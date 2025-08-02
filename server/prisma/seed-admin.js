import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

// To create a password / user for admins
const prisma = new PrismaClient();

async function seedAdmin() {
  const hashedPassword = await bcrypt.hash("Elithecat2025!", 10);

  const admin = await prisma.adminUser.create({
    data: {
      first_name: "Ted",
      last_name: "Schuster",
      email: "ted.schuster@gmail.com",
      password: hashedPassword,
      role: "SUPER_ADMIN",
    },
  });

  console.log("Admin user created:", admin.email);
}

seedAdmin()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
