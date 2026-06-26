import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import resourcesRouter from "./routes/resources";
import categoriesRouter from "./routes/categories";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: (origin, cb) => {
      const allowed = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
      ];
      if (
        !origin ||
        allowed.includes(origin) ||
        origin.startsWith("chrome-extension://")
      ) {
        cb(null, true);
      } else {
        cb(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "MarkNestt-api",
    timestamp: new Date().toISOString(),
  });
});

app.use("/resources", resourcesRouter);
app.use("/categories", categoriesRouter);

// Alias from spec
app.get("/due-reminders", (_req, res) => res.redirect(307, "/resources/due"));

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
