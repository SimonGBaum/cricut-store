// Prisma CLI settings: where the schema, migrations, and seed script live,
// and which database to use. Read by `prisma migrate`, `prisma db seed`, and
// `prisma studio` (all run from the api/ folder by our npm scripts).

import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// Load api/.env if it exists. Node can do this on its own, so we don't need
// the dotenv package.
if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "node --env-file=.env prisma/seed.js",
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});
