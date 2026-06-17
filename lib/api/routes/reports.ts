import { Hono } from "hono";
import { Role } from "@/app/generated/prisma";
import { requireRole } from "@/lib/api/middleware/auth";

export const reportsRoutes = new Hono();

// ── Report endpoints ──────────────────────────────────────────────────────

reportsRoutes.get("/", (c) => {
  return c.json({
    success: true,
    data: { items: [], total: 0, page: 1, limit: 20 },
  });
});

reportsRoutes.get("/:reportId", (c) => {
  return c.json(
    {
      success: false,
      error: { code: "NOT_FOUND", message: "보고서를 찾을 수 없습니다." },
    },
    404,
  );
});

reportsRoutes.post("/", requireRole(Role.SALESPERSON), (c) => {
  return c.json(
    {
      success: false,
      error: { code: "NOT_IMPLEMENTED", message: "미구현 기능입니다." },
    },
    501,
  );
});

reportsRoutes.put("/:reportId", requireRole(Role.SALESPERSON), (c) => {
  return c.json(
    {
      success: false,
      error: { code: "NOT_IMPLEMENTED", message: "미구현 기능입니다." },
    },
    501,
  );
});

reportsRoutes.patch("/:reportId/submit", requireRole(Role.SALESPERSON), (c) => {
  return c.json(
    {
      success: false,
      error: { code: "NOT_IMPLEMENTED", message: "미구현 기능입니다." },
    },
    501,
  );
});

reportsRoutes.patch(
  "/:reportId/review",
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

// ── Visit record endpoints ────────────────────────────────────────────────

reportsRoutes.post("/:reportId/visits", requireRole(Role.SALESPERSON), (c) => {
  return c.json(
    {
      success: false,
      error: { code: "NOT_IMPLEMENTED", message: "미구현 기능입니다." },
    },
    501,
  );
});

reportsRoutes.put(
  "/:reportId/visits/:visitId",
  requireRole(Role.SALESPERSON),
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

reportsRoutes.delete(
  "/:reportId/visits/:visitId",
  requireRole(Role.SALESPERSON),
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

// ── Report item endpoints ─────────────────────────────────────────────────

reportsRoutes.post("/:reportId/items", requireRole(Role.SALESPERSON), (c) => {
  return c.json(
    {
      success: false,
      error: { code: "NOT_IMPLEMENTED", message: "미구현 기능입니다." },
    },
    501,
  );
});

reportsRoutes.put(
  "/:reportId/items/:itemId",
  requireRole(Role.SALESPERSON),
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

reportsRoutes.delete(
  "/:reportId/items/:itemId",
  requireRole(Role.SALESPERSON),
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
