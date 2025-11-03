import express from "express";
const router = express.Router();
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
const saltRounds = 10;
import pkg from "@prisma/client";
const { PrismaClient } = pkg;

import { hash } from "crypto";
import verifyToken from "../utilities/verifyToken.mjs";
import verifyAdminToken from "../utilities/verifyAdminToken.mjs";
import crypto from "crypto";

const prisma = new PrismaClient();

// Logs in a user
router.post("/login", async (req, res) => {
  console.log("hitting route.");
  try {
    const { email, password } = req.body;

    const adminUser = await prisma.adminUser.findFirst({
      where: {
        email: {
          equals: email,
          mode: "insensitive",
        },
      },
      select: {
        id: true,
        password: true,
        email: true,
        role: true,
        first_name: true,
      },
    });

    console.log("THis is adminUser: ", adminUser);

    if (!adminUser) {
      return res
        .status(401)
        .send({ message: "Email isn't registered with Planible admin." });
    }

    const passMatch = await bcrypt.compare(password, adminUser.password);
    if (!passMatch) {
      return res.status(401).send({ message: "Password doesn't match" });
    }

    const token = jwt.sign(
      {
        exp: Math.floor(Date.now() / 1000) + 60 * 60 * 48,
        data: {
          id: adminUser.id,
          email: adminUser.email,
          role: adminUser.role,
          type: "admin",
        },
      },
      process.env.JWT_SECRET
    );

    // Set HTTP-only cookie
    res.cookie("adminAuthToken", token, {
      httpOnly: true,
      secure: req.secure || req.get("x-forwarded-proto") === "https",
      sameSite: "strict",
      maxAge: 48 * 60 * 60 * 1000, // 48 hours (matches JWT expiration)
    });

    res.status(200).send({
      id: adminUser.id,
      firstName: adminUser.first_name,
      lastName: adminUser.last_name,
      email: adminUser.email,
      role: adminUser.role,
    });
  } catch (error) {
    console.log(error);
    res.sendStatus(500);
  }
});

router.post("/logout", verifyToken, async (req, res) => {
  res.clearCookie("adminAuthToken");
  res.status(200).json({ message: "Logged out successfully" });
});

router.get("/me", verifyAdminToken, async (req, res) => {
  try {
    const adminData = req.user;

    console.log(adminData);
  } catch (error) {}
});

export default router;
