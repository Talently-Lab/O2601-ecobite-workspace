import { Router } from "express";

import restaurantRoutes from "./modules/restaurants/restaurant.routes.js";
import userRoutes from "./modules/users/user.routes.js";
import surplusRoutes from "./modules/surpluses/surplus.routes.js";
import orderRoutes from "./modules/orders/order.routes.js";
import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";

const router = Router();

router.use("/restaurants", restaurantRoutes);
router.use("/users", userRoutes);
router.use("/surpluses", surplusRoutes);
router.use("/orders", orderRoutes);
router.use("/dashboard", dashboardRoutes);

export default router;