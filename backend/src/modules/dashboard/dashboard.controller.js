import { getStats } from "./dashboard.service.js";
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