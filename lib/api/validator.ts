import { zValidator as honoValidator } from "@hono/zod-validator";
import type { ZodSchema } from "zod";
import type { ValidationTargets } from "hono";

type Target = keyof ValidationTargets;

export function zValidator<T extends ZodSchema>(target: Target, schema: T) {
  return honoValidator(target, schema, (result, c) => {
    if (!result.success) {
      return c.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message:
              result.error.issues[0]?.message ?? "입력값이 올바르지 않습니다.",
          },
        },
        400,
      );
    }
  });
}
