import { Hono } from "hono";
import { errorHandler } from "./middleware/error";
import { authMiddleware } from "./middleware/auth";
import { authRoutes } from "./routes/auth";
import { usersRoutes } from "./routes/users";
import { customersRoutes } from "./routes/customers";
import { reportsRoutes } from "./routes/reports";
import { commentsRoutes } from "./routes/comments";

const api = new Hono().basePath("/api");

api.onError(errorHandler);

// ── Public endpoints ──────────────────────────────────────────────────────
api.get("/health", (c) =>
  c.json({
    success: true,
    data: { status: "ok", timestamp: new Date().toISOString() },
  }),
);

api.route("/auth", authRoutes);

// ── Protected endpoints (JWT required) ───────────────────────────────────
const secured = new Hono();
secured.use("*", authMiddleware);
secured.route("/users", usersRoutes);
secured.route("/customers", customersRoutes);
secured.route("/reports", reportsRoutes);
secured.route("/items", commentsRoutes);

api.route("/", secured);

export default api;
