
import express from "express";
import cors from "cors";
import morgan from "morgan";

import healthRoutes from "./routes/health.routes.js";
import apiRoutes from "./api.routes.js";

import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();

const __dirname = path.dirname(
  fileURLToPath(import.meta.url)
);

// Exponer imágenes estáticas
app.use(
  "/images",
  express.static(
    path.join(__dirname, "../public/images")
  )
);

// Middlewares
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));

app.use(express.json());

// Registro de solicitudes HTTP según el entorno
if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
} else {
  app.use(morgan("combined", {
    skip: (req, res) => res.statusCode < 400
  }));
}

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "EcoBite API funcionando",
  });
});

// Health check de base de datos
app.use("/health", healthRoutes);

// Rutas principales de la API
app.use("/api", apiRoutes);

export default app;
