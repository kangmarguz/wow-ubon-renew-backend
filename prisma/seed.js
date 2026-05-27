import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = "admin@wowubon.local";
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail }
  });

  if (existingAdmin) {
    console.log("Admin user already exists.");
    return;
  }

  const passwordHash = await bcrypt.hash("admin1234", 10);

  await prisma.user.create({
    data: {
      name: "WOW UBON Admin",
      email: adminEmail,
      phoneNumber: "0800000000",
      passwordHash,
      role: "ADMIN"
    }
  });

  console.log("Seeded admin user:", adminEmail);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
