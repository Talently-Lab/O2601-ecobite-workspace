import prisma from "../../config/prisma.js";
import { randomInt } from "node:crypto";

const RESERVATION_EXPIRATION_HOURS = Number(
    process.env.RESERVATION_EXPIRATION_HOURS ?? 3
);

if (
    !Number.isFinite(RESERVATION_EXPIRATION_HOURS) ||
    RESERVATION_EXPIRATION_HOURS <= 0
) {
    throw new Error(
        "RESERVATION_EXPIRATION_HOURS debe ser un número positivo"
    );
}

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const generatePickupCode = () => {
    const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    let code = "";

    for (let i = 0; i < 6; i++) {
        code += characters[randomInt(characters.length)];
    }

    return code;
};

// Calcular el vencimiento efectivo de una reserva
const calculateReservationExpiration = (surplus, now) => {

    const date = surplus.date
        .toISOString()
        .slice(0, 10);

    const pickupFrom = surplus.pickupFrom
        .toISOString()
        .slice(11, 19);

    const pickupUntil = surplus.pickupUntil
        .toISOString()
        .slice(11, 19);

    const pickupStart = new Date(
        `${date}T${pickupFrom}-03:00`
    );

    const pickupEnd = new Date(
        `${date}T${pickupUntil}-03:00`
    );

    // Si la reserva es anticipada, el plazo comienza
    // cuando se habilita el horario de retiro
    const effectiveStart = Math.max(
        now.getTime(),
        pickupStart.getTime()
    );

    const maxExpiration =
        effectiveStart +
        RESERVATION_EXPIRATION_HOURS * 60 * 60 * 1000;

    // Obtener el menor de los tres límites
    const expiresAt = new Date(
        Math.min(
            maxExpiration,
            pickupEnd.getTime(),
            surplus.expiresAt.getTime()
        )
    );

    // Verificar que exista una ventana válida de retiro
    if (expiresAt.getTime() <= effectiveStart) {
        throw createError(
            "El excedente no tiene un horario de retiro disponible",
            400
        );
    }

    return expiresAt;
};

export const createOrder = async (userId, {
    surplusId,
    quantity,
}) => {

    for (let attempt = 0; attempt < 5; attempt++) {

        try {
            return await prisma.$transaction(async (tx) => {

                // 1. Buscar el excedente
                const surplus = await tx.surplus.findUnique({
                    where: {
                        id: surplusId,
                    },
                    include: {
                        restaurant: true,
                    },
                });

                if (!surplus) {
                    throw createError("El excedente no existe", 404);
                }

                // 2. Validar restaurante activo
                if (!surplus.restaurant.isActive) {
                    throw createError("El restaurante está inactivo", 400);
                }

                // 3. Validar vencimiento del excedente
                const date = surplus.date
                    .toISOString()
                    .slice(0, 10);

                const pickupUntil = surplus.pickupUntil
                    .toISOString()
                    .slice(11, 19);

                const expiration = new Date(
                    `${date}T${pickupUntil}-03:00`
                );

                const now = new Date();

                // Validar vencimiento del horario de retiro
                if (now >= expiration) {
                    throw createError("El excedente está vencido", 400);
                }

                // Validar vencimiento del alimento
                if (now >= surplus.expiresAt) {
                    throw createError("El alimento está vencido", 400);
                }


                // 4. Validar stock disponible
                if (surplus.quantityAvailable < quantity) {
                    throw createError("Stock insuficiente", 409);
                }

                // 5. Calcular importe total
                const totalAmount = surplus.rescuePrice.mul(quantity);

                if (totalAmount.gt("9999999999.99")) {
                    throw createError(
                        "El importe total supera el límite permitido",
                        400
                    );
                }

                // 6. Calcular kg de comida reservada
                const kgRescued = surplus.weightKg.mul(quantity);

                // 7. Generar código de retiro
                const pickupCode = generatePickupCode();


                // 8. Descontar stock de forma atómica
                const updated = await tx.surplus.updateMany({
                    where: {
                        id: surplusId,
                        quantityAvailable: {
                            gte: quantity,
                        },
                        expiresAt: {
                            gt: new Date(),
                        },
                        restaurant: {
                            isActive: true,
                        },
                    },
                    data: {
                        quantityAvailable: {
                            decrement: quantity,
                        },
                    },
                });

                if (updated.count === 0) {
                    throw createError(
                        "El excedente ya no está disponible o tiene stock insuficiente",
                        409
                    );
                }

                // 9. Calcular vencimiento y crear la reserva
                const reservationCreatedAt = new Date();

                const expiresAt = calculateReservationExpiration(
                    surplus,
                    reservationCreatedAt
                );

                const reservation = await tx.reservation.create({
                    data: {
                        userId,
                        surplusId,
                        quantity,
                        unitPrice: surplus.rescuePrice,
                        unitWeightKg: surplus.weightKg,
                        totalAmount,
                        pickupCode,
                        status: "RESERVADA",
                        createdAt: reservationCreatedAt,
                        expiresAt,
                    },
                });

                // 10. Obtener stock actualizado
                const updatedSurplus = await tx.surplus.findUnique({
                    where: {
                        id: surplusId,
                    },
                    select: {
                        quantityAvailable: true,
                    },
                });

                // 11. Devolver respuesta
                return {
                    id: reservation.id,
                    userId: reservation.userId,
                    surplusId: reservation.surplusId,
                    surplusName: surplus.name,
                    restaurantId: surplus.restaurantId,
                    restaurantName: surplus.restaurant.name,
                    restaurantAddress: surplus.restaurant.address,
                    quantity: reservation.quantity,
                    unitPrice: Number(reservation.unitPrice),
                    unitWeightKg: Number(reservation.unitWeightKg),
                    totalAmount: Number(reservation.totalAmount),
                    kgRescued: Number(kgRescued),
                    pickupCode: reservation.pickupCode,
                    status: reservation.status,
                    expiresAt: reservation.expiresAt,
                    date,
                    pickupFrom: surplus.pickupFrom
                        .toISOString()
                        .slice(11, 16),
                    pickupUntil: pickupUntil.slice(0, 5),
                    quantityAvailable: updatedSurplus.quantityAvailable,
                    pickedUpAt: reservation.pickedUpAt,
                    createdAt: reservation.createdAt,
                };
            });

        } catch (error) {

            // Si el código ya existe, reintentar la transacción
            if (error.code === "P2002") {
                continue;
            }

            throw error;
        }
    }

    throw createError(
        "No se pudo generar un código de retiro único",
        500
    );
};

export const pickupOrder = async (orderId, pickupCode) => {

    return await prisma.$transaction(async (tx) => {

        // 1. Buscar la reserva
        const reservation = await tx.reservation.findUnique({
            where: {
                id: orderId,
            },
            include: {
                surplus: true,
            },
        });

        if (!reservation) {
            throw createError("La reserva no existe", 404);
        }

        // 2. Verificar el estado de la reserva
        if (reservation.status !== "RESERVADA") {
            throw createError(
                "La reserva no se encuentra en estado RESERVADA",
                409
            );
        }

        // 3. Validar el código de retiro
        if (reservation.pickupCode !== pickupCode) {
            throw createError(
                "El código de retiro es incorrecto",
                400
            );
        }

        // 4. Obtener fecha y horarios de retiro
        const date = reservation.surplus.date
            .toISOString()
            .slice(0, 10);

        const pickupFrom = reservation.surplus.pickupFrom
            .toISOString()
            .slice(11, 19);

        const pickupUntil = reservation.surplus.pickupUntil
            .toISOString()
            .slice(11, 19);

        const start = new Date(
            `${date}T${pickupFrom}-03:00`
        );

        const end = new Date(
            `${date}T${pickupUntil}-03:00`
        );

        const now = new Date();

        // Validar vencimiento de la reserva
        if (now >= reservation.expiresAt) {
            throw createError(
                "La reserva está vencida",
                409
            );
        }

        // Validar vencimiento del alimento
        if (now >= reservation.surplus.expiresAt) {
            throw createError(
                "El alimento está vencido",
                400
            );
        }

        // Validar horario de retiro
        if (now < start || now >= end) {
            throw createError(
                "La reserva está fuera del horario de retiro",
                400
            );
        }

        // 6. Actualizar el estado de forma condicional
        const pickupTime = new Date();

        if (pickupTime >= end) {
            throw createError(
                "El horario de retiro ya finalizó",
                400
            );
        }

        const updated = await tx.reservation.updateMany({
            where: {
                id: orderId,
                status: "RESERVADA",
                pickupCode,
                expiresAt: {
                    gt: pickupTime,
                },
                surplus: {
                    expiresAt: {
                        gt: pickupTime,
                    },
                },
            },
            data: {
                status: "RETIRADA",
                pickedUpAt: pickupTime,
            },
        });

        // 7. Obtener la reserva actualizada
        const updatedReservation =
            await tx.reservation.findUnique({
                where: {
                    id: orderId,
                },
            });

        // 8. Calcular comida efectivamente rescatada
        const kgRescued = updatedReservation.unitWeightKg
            .mul(updatedReservation.quantity);

        return {
            id: updatedReservation.id,
            surplusId: updatedReservation.surplusId,
            quantity: updatedReservation.quantity,
            totalAmount: Number(updatedReservation.totalAmount),
            kgRescued: Number(kgRescued),
            status: updatedReservation.status,
            pickedUpAt: updatedReservation.pickedUpAt,
        };
    });
};

// Procesar reservas vencidas
export const expireReservations = async () => {

    const now = new Date();

    // 1. Buscar reservas pendientes cuyo plazo venció
    const expiredReservations = await prisma.reservation.findMany({
        where: {
            status: "RESERVADA",
            expiresAt: {
                lte: now,
            },
        },
        select: {
            id: true,
            surplusId: true,
            quantity: true,
        },
    });

    let expiredCount = 0;
    let restoredStock = 0;

    // 2. Procesar cada reserva dentro de una transacción
    for (const reservation of expiredReservations) {

        const result = await prisma.$transaction(async (tx) => {

            const currentDate = new Date();

            // 3. Cambiar el estado de forma condicional
            const updated = await tx.reservation.updateMany({
                where: {
                    id: reservation.id,
                    status: "RESERVADA",
                    expiresAt: {
                        lte: currentDate,
                    },
                },
                data: {
                    status: "NO_RETIRADA",
                },
            });

            // Si otro proceso ya modificó la reserva,
            // no volvemos a procesarla
            if (updated.count === 0) {
                return {
                    expired: false,
                    restored: 0,
                };
            }

            // 4. Obtener fecha y hora actual de Argentina
            const localNow = new Date(
                currentDate.getTime() - 3 * 60 * 60 * 1000
            );

            const today = new Date(
                `${localNow.toISOString().slice(0, 10)}T00:00:00Z`
            );

            const currentTime = new Date(
                `1970-01-01T${localNow.toISOString().slice(11, 23)}Z`
            );

            // 5. Devolver stock únicamente si el excedente
            // continúa disponible según los datos registrados
            const restored = await tx.surplus.updateMany({
                where: {
                    id: reservation.surplusId,

                    expiresAt: {
                        gt: currentDate,
                    },

                    restaurant: {
                        isActive: true,
                    },

                    OR: [
                        {
                            date: {
                                gt: today,
                            },
                        },
                        {
                            date: today,
                            pickupUntil: {
                                gt: currentTime,
                            },
                        },
                    ],
                },

                data: {
                    quantityAvailable: {
                        increment: reservation.quantity,
                    },
                },
            });

            return {
                expired: true,
                restored: restored.count > 0
                    ? reservation.quantity
                    : 0,
            };
        });

        if (result.expired) {
            expiredCount++;
            restoredStock += result.restored;
        }
    }

    return {
        expiredCount,
        restoredStock,
    };
};