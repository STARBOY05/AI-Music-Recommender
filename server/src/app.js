import cors from "cors";
import express from "express";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFound } from "./middleware/notFound.js";
import authRoutes from "./routes/authRoutes.js";
import libraryRoutes from "./routes/libraryRoutes.js";
import mediaRoutes from "./routes/mediaRoutes.js";
import recommendationRoutes from "./routes/recommendationRoutes.js";
import songRoutes from "./routes/songRoutes.js";

function parseAllowedOrigins(clientUrl) {
  return clientUrl
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

export function createApp(clientUrl) {
  const app = express();
  const allowedOrigins = parseAllowedOrigins(clientUrl);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }

        callback(new Error("CORS origin not allowed"));
      },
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
        auth: "/api/auth",
        media: "/api/media/image",
        songs: "/api/songs",
        library: "/api/library/overview",
        recommendations: "/api/recommendations"
      }
    });
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", service: "Sonique AI API" });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/media", mediaRoutes);
  app.use("/api/songs", songRoutes);
  app.use("/api/library", libraryRoutes);
  app.use("/api/recommendations", recommendationRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
