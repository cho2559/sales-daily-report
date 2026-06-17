import type { ErrorHandler } from "hono";
import { ZodError } from "zod";

export const errorHandler: ErrorHandler = (err, c) => {
  if (err instanceof ZodError) {
    return c.json(
      {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: err.issues[0]?.message ?? "입력값이 올바르지 않습니다.",
        },
      },
      400,
    );
  }
  console.error("[API Error]", err);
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
};
