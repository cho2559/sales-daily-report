import { createMiddleware } from "hono/factory";
import { verifyToken, type JwtPayload } from "@/lib/auth";
import type { Role } from "@/app/generated/prisma";

type Variables = {
  user: JwtPayload;
};

export const authMiddleware = createMiddleware<{ Variables: Variables }>(
  async (c, next) => {
    const authHeader = c.req.header("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return c.json(
        {
          success: false,
          error: { code: "UNAUTHORIZED", message: "인증 토큰이 필요합니다." },
        },
        401,
      );
    }

    const token = authHeader.slice(7);
    try {
      const payload = verifyToken(token);
      c.set("user", payload);
      await next();
    } catch {
      return c.json(
        {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "토큰이 유효하지 않거나 만료되었습니다.",
          },
        },
        401,
      );
    }
  },
);

export const requireRole = (...roles: Role[]) =>
  createMiddleware<{ Variables: Variables }>(async (c, next) => {
    const user = c.get("user");
    if (!roles.includes(user.role)) {
      return c.json(
        {
          success: false,
          error: { code: "FORBIDDEN", message: "권한이 없습니다." },
        },
        403,
      );
    }
    await next();
  });
