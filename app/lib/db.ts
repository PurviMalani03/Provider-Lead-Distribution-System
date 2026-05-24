import { PrismaClient } from '@prisma/client';

// 1. Force the connection string into the environment at the absolute earliest moment
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = 'postgresql://neondb_owner:npg_XVkO6YgNLyG2@ep-lucky-flower-aqzv90tf.c-8.us-east-1.aws.neon.tech/neondb?sslmode=require';
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// 2. Initialize cleanly with NO parameters inside the parentheses (Satisfies TypeScript!)
export const db = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db;