import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import path from 'node:path';

let client: PrismaClient | null = null;

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

export function getPrisma(): PrismaClient {
  if (!client) {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL is required');
    }
    client = new PrismaClient({
      datasources: { db: { url: process.env.DATABASE_URL } },
    });
  }
  return client;
}
