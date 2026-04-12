import cors from "cors";
import express from "express";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFound } from "./middleware/notFound.js";
import libraryRoutes from "./routes/libraryRoutes.js";
import recommendationRoutes from "./routes/recommendationRoutes.js";
import songRoutes from "./routes/songRoutes.js";

export function createApp(clientUrl) {
  const app = express();

  app.use(
    cors({
      origin: clientUrl,
      credentials: true
    })
  );
  app.use(express.json());

  app.get("/", (req, res) => {
    res.json({
      name: "Sonique AI API",
      status: "ok",
      docs: {
        health: "/api/health",
        songs: "/api/songs",
        library: "/api/library/overview",
        recommendations: "/api/recommendations"
      }
    });
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", service: "Sonique AI API" });
  });

  app.use("/api/songs", songRoutes);
  app.use("/api/library", libraryRoutes);
  app.use("/api/recommendations", recommendationRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
