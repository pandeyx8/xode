import "dotenv/config";
import {PrismaClient} from "@prisma/client";

const globalPrisma = globalThis as unknown as { prisma: PrismaClient };

const prismaArgs = process.env.DATABASE_URL
	? ({ adapter: process.env.DATABASE_URL } as any)
	: undefined;

export const db = globalPrisma.prisma || new PrismaClient(prismaArgs);

if (process.env.NODE_ENV !== "production") globalPrisma.prisma = db;