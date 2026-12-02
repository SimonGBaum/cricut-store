// One shared Prisma client for the whole API. Every route file imports
// `prisma` from here to talk to the SQLite database (so there's only ever one
// connection). Also used by prisma/seed.js.

import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
// This code is generated from prisma/schema.prisma by `prisma generate`.
// It's TypeScript, but Node 24 can run it as-is, so we never write TS ourselves.
import { PrismaClient } from "./generated/prisma/client.ts";

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL });

export const prisma = new PrismaClient({ adapter });
