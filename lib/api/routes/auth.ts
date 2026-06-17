import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@/lib/api/validator";
import { prisma } from "@/lib/prisma";
import { comparePassword } from "@/lib/password";
import { signToken } from "@/lib/auth";

export const authRoutes = new Hono();

const loginSchema = z.object({
  email: z.string().email("유효한 이메일 주소를 입력하세요."),
  password: z.string().min(1, "비밀번호를 입력하세요."),
});

authRoutes.post("/login", zValidator("json", loginSchema), async (c) => {
  const { email, password } = c.req.valid("json");

  const user = await prisma.user.findUnique({ where: { email } });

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

  const token = signToken({ sub: user.id, email: user.email, role: user.role });

  return c.json({
    success: true,
    data: {
      token,
      user: {
        user_id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
      },
    },
  });
});

authRoutes.post("/logout", (c) => {
  return c.json({ success: true, data: null });
});
