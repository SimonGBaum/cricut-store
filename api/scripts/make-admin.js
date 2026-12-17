// Makes an existing account the shop's admin (#60). From the project root:
//  npm run make-admin -- her@example.com
// On the live site, run it inside Railway with `railway ssh` (README
// section 14, Phase 7). The account must already exist, so register on the
// site first. Running it again for the same email changes nothing.

import { prisma } from "../src/db.js";

// Emails are saved in lowercase (routes/auth.js), so match that.
const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Usage: npm run make-admin -- <email of an existing account>");
  process.exit(1);
}

const user = await prisma.user.findUnique({ where: { email } });
if (!user) {
  console.error(
    `No account with the email ${email}. Register on the site first.`,
  );
  await prisma.$disconnect();
  process.exit(1);
}

await prisma.user.update({ where: { id: user.id }, data: { role: "admin" } });
console.log(`${user.firstName} ${user.lastName} (${email}) is now an admin.`);
await prisma.$disconnect();
