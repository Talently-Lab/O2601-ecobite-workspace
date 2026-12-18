
import express from "express";
import cors from "cors";
import morgan from "morgan";

import healthRoutes from "./routes/health.routes.js";
import apiRoutes from "./api.routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";

import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();

const __dirname = path.dirname(
  fileURLToPath(import.meta.url)
);

// Middlewares
app.use(morgan("dev"));

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));

app.use(express.json());

// Exponer imágenes estáticas
app.use(
  "/images",
  express.static(
    path.join(__dirname, "../public/images")
  )
);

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

// Manejo de rutas inexistentes
app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: "Ruta no encontrada"
  });
});

// Manejo global de errores
app.use(errorHandler);

export default app;

