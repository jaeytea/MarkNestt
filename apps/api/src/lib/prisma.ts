import { PrismaClient } from "@prisma/client";

// Singleton pattern — prevents multiple PrismaClient instances in dev
// (ts-node-dev reloads modules; without this you'd exhaust SQLite connections)

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

export const prisma: PrismaClient =
  global.__prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  global.__prisma = prisma;
}
