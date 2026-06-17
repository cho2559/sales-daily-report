import { Hono } from "hono";
import { Role } from "@/app/generated/prisma";
import { requireRole } from "@/lib/api/middleware/auth";

export const usersRoutes = new Hono();

usersRoutes.get("/", requireRole(Role.ADMIN), (c) => {
  return c.json({
    success: true,
    data: { items: [], total: 0, page: 1, limit: 20 },
  });
});

usersRoutes.get("/:userId", (c) => {
  return c.json(
    {
      success: false,
      error: { code: "NOT_FOUND", message: "사원을 찾을 수 없습니다." },
    },
    404,
  );
});

usersRoutes.post("/", requireRole(Role.ADMIN), (c) => {
  return c.json(
    {
      success: false,
      error: { code: "NOT_IMPLEMENTED", message: "미구현 기능입니다." },
    },
    501,
  );
});

usersRoutes.put("/:userId", requireRole(Role.ADMIN), (c) => {
  return c.json(
    {
      success: false,
      error: { code: "NOT_IMPLEMENTED", message: "미구현 기능입니다." },
    },
    501,
  );
});

usersRoutes.delete("/:userId", requireRole(Role.ADMIN), (c) => {
  return c.json(
    {
      success: false,
      error: { code: "NOT_IMPLEMENTED", message: "미구현 기능입니다." },
    },
    501,
  );
});
