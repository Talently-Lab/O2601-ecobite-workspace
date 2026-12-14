import prisma from "../../config/prisma.js";

const CO2_FACTOR = 2.5;

// Obtener estadísticas generales del dashboard
export const getStats = async () => {

    const [stats] = await prisma.$queryRaw`
        SELECT
            COUNT(*) AS "totalReservations",

            COUNT(*) FILTER (
                WHERE status = 'RETIRADA'
            ) AS "totalPickedUp",

            COALESCE(
                SUM(total_amount) FILTER (
                    WHERE status = 'RETIRADA'
                ), 0
            ) AS "totalRevenue",

            COALESCE(
                SUM(quantity * unit_weight_kg) FILTER (
                    WHERE status = 'RETIRADA'
                ), 0
            ) AS "totalKgRescued"

        FROM reservations;
    `;

    const totalReservations = Number(stats.totalReservations);
    const totalPickedUp = Number(stats.totalPickedUp);
    const totalRevenue = Number(stats.totalRevenue);
    const totalKgRescued = Number(stats.totalKgRescued);

    // Calcular porcentaje de reservas retiradas
    const pickupRate = totalReservations > 0
        ? (totalPickedUp / totalReservations) * 100
        : 0;

    // Calcular CO2 equivalente evitado (estimado)
    const totalCo2Saved = totalKgRescued * CO2_FACTOR;

    return {
        totalReservations,
        totalPickedUp,
        totalRevenue: Number(totalRevenue.toFixed(2)),
        totalKgRescued: Number(totalKgRescued.toFixed(3)),
        totalCo2Saved: Number(totalCo2Saved.toFixed(3)),
        pickupRate: Number(pickupRate.toFixed(2)),
    };
};

// Obtener los kg rescatados por día de la semana actual
export const getWeeklyStats = async () => {

    const weeklyStats = await prisma.$queryRaw`
        WITH week AS (
            SELECT DATE_TRUNC(
                'week',
                NOW() AT TIME ZONE 'America/Argentina/Buenos_Aires'
            )::date AS week_start
        ),

        days AS (
            SELECT week_start + i AS day
            FROM week
            CROSS JOIN generate_series(0, 6) AS i
        )

        SELECT
            TO_CHAR(d.day, 'YYYY-MM-DD') AS "date",

            COALESCE(
                SUM(r.quantity * r.unit_weight_kg), 0
            ) AS "totalKgRescued"

        FROM days d

        LEFT JOIN reservations r
            ON (
                r.picked_up_at AT TIME ZONE
                'America/Argentina/Buenos_Aires'
            )::date = d.day
            AND r.status = 'RETIRADA'

        GROUP BY d.day
        ORDER BY d.day ASC;
    `;

    return weeklyStats.map((item) => ({
        date: item.date,
        totalKgRescued: Number(
            Number(item.totalKgRescued).toFixed(3)
        ),
    }));
};

// Obtener el detalle de las reservas del dashboard
export const getReservations = async (status = "ALL") => {

    const reservations = await prisma.$queryRaw`
        SELECT
            r.id,

            TO_CHAR(
                r.created_at AT TIME ZONE
                'America/Argentina/Buenos_Aires',
                'YYYY-MM-DD'
            ) AS "date",

            s.name AS "foodName",

            r.quantity * r.unit_weight_kg AS "weightKg",

            r.status::text AS "status"

        FROM reservations r

        INNER JOIN surpluses s
            ON r.surplus_id = s.id

        WHERE (${status} = 'ALL' OR r.status::text = ${status})

        ORDER BY r.created_at DESC, r.id DESC

        LIMIT 100;
    `;

    return reservations.map((reservation) => ({
        id: reservation.id,
        date: reservation.date,
        foodName: reservation.foodName,
        weightKg: Number(
            Number(reservation.weightKg).toFixed(3)
        ),
        status: reservation.status,
    }));
};