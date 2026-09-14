import { PrismaClient } from "@prisma/client";

// 开发环境避免热重载产生多个连接
const prisma = (global as unknown as { __prisma?: PrismaClient }).__prisma
  ?? new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
    });

if (process.env.NODE_ENV !== "production") {
  (global as unknown as { __prisma?: PrismaClient }).__prisma = prisma;
}

export default prisma;
