// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { User } from "@/app/generated/prisma";

// ── Mock setup (vi.mock is hoisted before imports) ────────────────────────

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
    },
  },
}));

vi.mock("@/lib/password", () => ({
  comparePassword: vi.fn(),
}));

// ── Import after mocks ────────────────────────────────────────────────────

import app from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { comparePassword } from "@/lib/password";
import { signToken } from "@/lib/auth";

// ── Test helpers ──────────────────────────────────────────────────────────

const mockFindUnique = vi.mocked(prisma.user.findUnique);
const mockCompare = vi.mocked(comparePassword);

const SEED_USER: User = {
  id: "user_001",
  email: "hong@test.com",
  name: "홍길동",
  password: "hashed_password",
  role: "SALESPERSON",
  department: "영업1팀",
  phone: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

function makeAuthHeader(user: User): Record<string, string> {
  process.env.JWT_SECRET = "test-secret-key-32-chars-minimum!";
  const token = signToken({ sub: user.id, email: user.email, role: user.role });
  return { Authorization: `Bearer ${token}` };
}

// ── Tests ─────────────────────────────────────────────────────────────────

describe("TC-AUTH: 인증 테스트", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.JWT_SECRET = "test-secret-key-32-chars-minimum!";
  });

  // ── TC-AUTH-001: 정상 로그인 ─────────────────────────────────────────

  it("TC-AUTH-001: 정상 로그인 — HTTP 200, token 반환, role 확인", async () => {
    mockFindUnique.mockResolvedValue(SEED_USER);
    mockCompare.mockResolvedValue(true);

    const res = await app.request("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "hong@test.com", password: "test1234" }),
    });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(typeof body.data.token).toBe("string");
    expect(body.data.token.split(".")).toHaveLength(3); // JWT format
    expect(body.data.user.role).toBe("SALESPERSON");
    expect(body.data.user.email).toBe("hong@test.com");
  });

  // ── TC-AUTH-002: 잘못된 비밀번호 ────────────────────────────────────

  it("TC-AUTH-002: 잘못된 비밀번호 — HTTP 401, UNAUTHORIZED", async () => {
    mockFindUnique.mockResolvedValue(SEED_USER);
    mockCompare.mockResolvedValue(false);

    const res = await app.request("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "hong@test.com",
        password: "wrong_password",
      }),
    });

    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.success).toBe(false);
    expect(body.error.code).toBe("UNAUTHORIZED");
  });

  // ── TC-AUTH-003: 존재하지 않는 이메일 ───────────────────────────────

  it("TC-AUTH-003: 존재하지 않는 이메일 — HTTP 401, UNAUTHORIZED", async () => {
    mockFindUnique.mockResolvedValue(null);

    const res = await app.request("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "nobody@test.com", password: "test1234" }),
    });

    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.success).toBe(false);
    expect(body.error.code).toBe("UNAUTHORIZED");
  });

  // ── TC-AUTH-004: 토큰 없이 API 호출 ─────────────────────────────────

  it("TC-AUTH-004: Authorization 헤더 없이 보호된 API 호출 — HTTP 401", async () => {
    const res = await app.request("/api/reports", {
      method: "GET",
    });

    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.success).toBe(false);
    expect(body.error.code).toBe("UNAUTHORIZED");
  });

  // ── TC-AUTH-005: 로그인 유효성 검사 ─────────────────────────────────

  it("TC-AUTH-005: 이메일 형식 오류 — HTTP 400, VALIDATION_ERROR", async () => {
    const res = await app.request("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "not-an-email", password: "test1234" }),
    });

    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.success).toBe(false);
    expect(body.error.code).toBe("VALIDATION_ERROR");
  });

  // ── TC-USR-002: SALESPERSON 권한 거부 ────────────────────────────────

  it("TC-USR-002: SALESPERSON 토큰으로 사원 목록 조회 — HTTP 403, FORBIDDEN", async () => {
    const headers = makeAuthHeader(SEED_USER); // SALESPERSON

    const res = await app.request("/api/users", {
      method: "GET",
      headers,
    });

    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.success).toBe(false);
    expect(body.error.code).toBe("FORBIDDEN");
  });

  // ── TC-CUS-005: SALESPERSON 고객 등록 권한 거부 ──────────────────────

  it("TC-CUS-005: SALESPERSON 토큰으로 고객 등록 — HTTP 403, FORBIDDEN", async () => {
    const headers = makeAuthHeader(SEED_USER); // SALESPERSON

    const res = await app.request("/api/customers", {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ company_name: "테스트" }),
    });

    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.success).toBe(false);
    expect(body.error.code).toBe("FORBIDDEN");
  });

  // ── /api/health 엔드포인트 확인 ──────────────────────────────────────

  it("health check — HTTP 200, status ok", async () => {
    const res = await app.request("/api/health");
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.status).toBe("ok");
  });
});
