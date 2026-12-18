import { expireReservations } from "../modules/orders/order.service.js";

// Frecuencia de ejecución: 1 minuto
const INTERVAL_MS = 60 * 1000;

let isRunning = false;
let intervalId = null;

// Ejecutar el proceso de vencimientos
const runExpirationJob = async () => {

    // Evitar ejecuciones simultáneas
    // dentro de la misma instancia del servidor
    if (isRunning) {
        return;
    }

    isRunning = true;

    try {

        const result = await expireReservations();

        if (
            process.env.NODE_ENV !== "production" &&
            result.expiredCount > 0
        ) {

            console.log(
                `[Expiration Job] Reservas vencidas: ${result.expiredCount}`
            );

            console.log(
                `[Expiration Job] Unidades devueltas: ${result.restoredStock}`
            );
        }

    } catch (error) {

        console.error(
            "[Expiration Job] Error al procesar reservas:",
            error
        );

    } finally {

        isRunning = false;
    }
};

// Iniciar el job automático
export const startReservationExpirationJob = () => {

    if (intervalId !== null) {
        return;
    }

    if (process.env.NODE_ENV !== "production") {
        console.log(
            "[Expiration Job] Iniciado. Revisión cada 60 segundos."
        );
    }

    // Primera ejecución al iniciar el servidor
    void runExpirationJob();

    // Ejecuciones periódicas
    intervalId = setInterval(
        runExpirationJob,
        INTERVAL_MS
    );
};
