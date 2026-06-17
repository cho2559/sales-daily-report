import { config } from "dotenv";
config({ path: ".env.local" });

import { PrismaClient } from "../app/generated/prisma";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("test1234", 10);

  const users = [
    {
      email: "hong@test.com",
      name: "홍길동",
      role: "SALESPERSON" as const,
      department: "영업1팀",
    },
    {
      email: "lee@test.com",
      name: "이영희",
      role: "SALESPERSON" as const,
      department: "영업1팀",
    },
    {
      email: "kim@test.com",
      name: "김팀장",
      role: "MANAGER" as const,
      department: "영업1팀",
    },
    {
      email: "admin@test.com",
      name: "관리자",
      role: "ADMIN" as const,
      department: undefined,
    },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: { ...user, password },
    });
    console.log(`Upserted user: ${user.email}`);
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
