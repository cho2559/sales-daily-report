import { Hono } from "hono";
import { Role } from "@/app/generated/prisma";
import { requireRole } from "@/lib/api/middleware/auth";

// Mounted at /items — handles /api/items/:itemId/comments
export const commentsRoutes = new Hono();

commentsRoutes.post(
  "/:itemId/comments",
  requireRole(Role.MANAGER, Role.ADMIN),
  (c) => {
    return c.json(
      {
        success: false,
        error: { code: "NOT_IMPLEMENTED", message: "미구현 기능입니다." },
      },
      501,
    );
  },
);

commentsRoutes.put(
  "/:itemId/comments/:commentId",
  requireRole(Role.MANAGER, Role.ADMIN),
  (c) => {
    return c.json(
      {
        success: false,
        error: { code: "NOT_IMPLEMENTED", message: "미구현 기능입니다." },
      },
      501,
    );
  },
);

commentsRoutes.delete(
  "/:itemId/comments/:commentId",
  requireRole(Role.MANAGER, Role.ADMIN),
  (c) => {
    return c.json(
      {
        success: false,
        error: { code: "NOT_IMPLEMENTED", message: "미구현 기능입니다." },
      },
      501,
    );
  },
);
