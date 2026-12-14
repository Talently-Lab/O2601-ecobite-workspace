import { getStats, getWeeklyStats, getReservations } from "./dashboard.service.js";
import ResponseHelper from "../../utils/responseHelper.js";

// Obtener estadísticas generales
export const stats = async (req, res) => {

    try {

        const dashboardStats = await getStats();

        return ResponseHelper.success(
            res,
            dashboardStats,
            "Estadísticas obtenidas correctamente"
        );

    } catch (error) {

        return ResponseHelper.error(
            res,
            "Error al obtener las estadísticas",
            error
        );
    }
};

// Obtener estadísticas semanales
export const weekly = async (req, res) => {

    try {

        const weeklyStats = await getWeeklyStats();

        return ResponseHelper.success(
            res,
            weeklyStats,
            "Estadísticas semanales obtenidas correctamente"
        );

    } catch (error) {

        return ResponseHelper.error(
            res,
            "Error al obtener las estadísticas semanales",
            error
        );
    }
};

// Obtener el listado de reservas del dashboard
export const reservations = async (req, res) => {

    try {

        const { status = "ALL" } = req.query;

        const validStatuses = [
            "ALL",
            "RESERVADA",
            "RETIRADA",
            "CANCELADA",
            "NO_RETIRADA",
        ];

        // Validar el estado recibido
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Estado de reserva inválido",
            });
        }

        const reservationsList = await getReservations(status);

        return ResponseHelper.success(
            res,
            reservationsList,
            "Reservas obtenidas correctamente"
        );

    } catch (error) {

        return ResponseHelper.error(
            res,
            "Error al obtener las reservas",
            error
        );
    }
};