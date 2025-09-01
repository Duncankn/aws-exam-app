// src/lib/prisma.ts
import { PrismaClient } from '@prisma/client';

// This setup prevents multiple instances of PrismaClient being created in development
// due to Next.js's hot-reloading feature.

declare global {
  // allow global `var` declarations
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

export const prisma =
  global.prisma ||
  new PrismaClient({
    // Optional: log queries to the console for debugging
    // log: ['query'],
  });

if (process.env.NODE_ENV !== 'production') global.prisma = prisma;
