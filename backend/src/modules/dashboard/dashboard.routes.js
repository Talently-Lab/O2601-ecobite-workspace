import { Router } from "express";

import { stats } from "./dashboard.controller.js";

import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/authorize.middleware.js";

const router = Router();

// Estadísticas generales - Solo administrador
router.get(
    "/stats",
    authenticate,
    authorize("ADMIN"),
    stats
);

export default router;