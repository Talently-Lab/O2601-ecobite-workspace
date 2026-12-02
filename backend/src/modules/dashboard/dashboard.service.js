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