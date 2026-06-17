import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@/lib/api/validator";
import { prisma } from "@/lib/prisma";
import { comparePassword } from "@/lib/password";
import { signToken } from "@/lib/auth";

export const authRoutes = new Hono();

// ── Zod 검증 스키마 ──────────────────────────────────────────────────────────
const LoginSchema = z.object({
  email: z.string().email("유효한 이메일 형식이어야 합니다."),
  password: z.string().min(1, "비밀번호를 입력하세요."),
});

// ── POST /api/auth/login ─────────────────────────────────────────────────────
authRoutes.post("/login", zValidator("json", LoginSchema), async (c) => {
  const { email, password } = c.req.valid("json");

  try {
    const user = await prisma.user.findUnique({ where: { email } });

    // 이메일 미존재 또는 비밀번호 불일치 모두 동일 메시지 (열거형 공격 방지)
    if (!user || !(await comparePassword(password, user.password))) {
      return c.json(
        {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "이메일 또는 비밀번호가 올바르지 않습니다.",
          },
        },
        401,
      );
    }

    // JWT payload: sub(user_id), email, role — 만료 24h
    const token = signToken({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return c.json(
      {
        success: true,
        data: {
          token,
          user: {
            user_id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            department: user.department ?? null,
          },
        },
      },
      200,
    );
  } catch {
    return c.json(
      {
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "서버 내부 오류가 발생했습니다.",
        },
      },
      500,
    );
  }
});

// ── POST /api/auth/logout ────────────────────────────────────────────────────
// MVP: 서버는 stateless JWT이므로 200만 반환. 클라이언트가 토큰 삭제.
authRoutes.post("/logout", (c) => {
  return c.json({ success: true, data: null }, 200);
});
