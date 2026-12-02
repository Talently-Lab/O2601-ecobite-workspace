import { Router } from "express";

import { stats, weekly } from "./dashboard.controller.js";

import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/authorize.middleware.js";

const router = Router();

// Estadísticas generales - Solo administrador
router.get("/stats", authenticate, authorize("ADMIN"), stats);

// Estadísticas semanales - Solo administrador
router.get("/weekly", authenticate, authorize("ADMIN"), weekly);

export default router;