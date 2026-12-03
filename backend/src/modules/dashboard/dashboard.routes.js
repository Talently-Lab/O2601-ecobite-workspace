import { Router } from "express";

import {stats, weekly, reservations, } from "./dashboard.controller.js";

import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/authorize.middleware.js";

const router = Router();

// Estadísticas generales - Solo administrador
router.get("/stats", authenticate, authorize("ADMIN"), stats);

// Estadísticas semanales - Solo administrador
router.get("/weekly", authenticate, authorize("ADMIN"), weekly);

// Detalle de reservas - Solo administrador
router.get("/reservations", authenticate, authorize("ADMIN"), reservations );

export default router;