
import ResponseHelper from "../utils/responseHelper.js";

// Manejo global de errores
export const errorHandler = (err, req, res, next) => {

    if (res.headersSent) {
        return next(err);
    }

    // Errores de formato JSON
    if (err.type === "entity.parse.failed") {
        return ResponseHelper.badRequest(
            res,
            "El formato JSON de la petición es inválido"
        );
    }

    // Errores HTTP conocidos
    const status = err.status || err.statusCode;

    if (Number.isInteger(status) && status >= 400 && status < 500) {
        return res.status(status).json({
            success: false,
            message: "No se pudo procesar la petición"
        });
    }

    // Errores inesperados del servidor
    return ResponseHelper.error(
        res,
        "Error interno del servidor",
        err
    );
};
