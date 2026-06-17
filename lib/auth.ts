import jwt from "jsonwebtoken";
import type { Role } from "@/app/generated/prisma";

export type JwtPayload = {
  sub: string;
  email: string;
  role: Role;
  iat: number;
  exp: number;
};

export function signToken(payload: Omit<JwtPayload, "iat" | "exp">): string {
  const secret = process.env.JWT_SECRET!;
  const expiresIn = (process.env.JWT_EXPIRES_IN ??
    "24h") as jwt.SignOptions["expiresIn"];
  return jwt.sign(payload, secret, { expiresIn });
}

export function verifyToken(token: string): JwtPayload {
  const secret = process.env.JWT_SECRET!;
  return jwt.verify(token, secret) as JwtPayload;
}
