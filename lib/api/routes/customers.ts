import { Hono } from "hono";
import { Role } from "@/app/generated/prisma";
import { requireRole } from "@/lib/api/middleware/auth";

export const customersRoutes = new Hono();

customersRoutes.get("/", (c) => {
  return c.json({
    success: true,
    data: { items: [], total: 0, page: 1, limit: 20 },
  });
});

customersRoutes.get("/:customerId", (c) => {
  return c.json(
    {
      success: false,
      error: { code: "NOT_FOUND", message: "고객을 찾을 수 없습니다." },
    },
    404,
  );
});

customersRoutes.post("/", requireRole(Role.ADMIN), (c) => {
  return c.json(
    {
      success: false,
      error: { code: "NOT_IMPLEMENTED", message: "미구현 기능입니다." },
    },
    501,
  );
});

customersRoutes.put("/:customerId", requireRole(Role.ADMIN), (c) => {
  return c.json(
    {
      success: false,
      error: { code: "NOT_IMPLEMENTED", message: "미구현 기능입니다." },
    },
    501,
  );
});

customersRoutes.delete("/:customerId", requireRole(Role.ADMIN), (c) => {
  return c.json(
    {
      success: false,
      error: { code: "NOT_IMPLEMENTED", message: "미구현 기능입니다." },
    },
    501,
  );
});
