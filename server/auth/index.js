import express from "express";
const router = express.Router();
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
const saltRounds = 10;
// import { PrismaClient } from "../generated/prisma/client.ts";
// import { PrismaClient } from "@prisma/client";
import pkg from "@prisma/client";
const { PrismaClient } = pkg;

import { hash } from "crypto";
import verifyToken from "../utilities/verifyToken.mjs";
import crypto from "crypto";

const prisma = new PrismaClient();

// Creates a new user via registration, adds a token
router.post("/register", async (req, res) => {
  try {
    const { email, firstName, password } = req.body;

    // Checks to see if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      return res.status(400).json({
        error: "Email already exists.",
      });
    }

    if (!email || !firstName || !password) {
      return res
        .status(400)
        .json({ error: "Make sure you've completed all fields." });
    }

    const hashPassword = await bcrypt.hash(password, saltRounds);
    const newUser = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        first_name: firstName,
        password: hashPassword,
        login_count: 1,
        last_login: new Date().toISOString(),
        created_at: new Date().toISOString(),
      },
    });

    const token = jwt.sign(
      {
        exp: Math.floor(Date.now() / 1000) + 60 * 60 * 48,
        data: { id: newUser.id, email: newUser.email },
      },
      process.env.JWT_SECRET
    );

    // Set HTTP-only cookie
    res.cookie("authToken", token, {
      httpOnly: true,
      secure: req.secure || req.get("x-forwarded-proto") === "https",
      sameSite: "strict",
      maxAge: 48 * 60 * 60 * 1000, // 48 hours (matches JWT expiration)
    });

    res.status(200).json({
      // token: token,

      id: newUser.id,
      firstName: newUser.first_name,
      email: newUser.email,
      plansPurchasedTotal: newUser.plans_purchased_total,
      plansRemainingCurrent: newUser.plans_remaining_current,
      purchaserType: newUser.purchaser_type,
      subscriptionExpiresAt: newUser.subscription_expires_at,
      freePlansGenerated: newUser.free_plans_generated,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Registration failed" });
  }
});

// Logs in a user
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findFirst({
      where: {
        email: {
          equals: email,
          mode: "insensitive",
        },
      },
    });

    if (!user) {
      return res
        .status(401)
        .send({ message: "Email isn't registered with Planible." });
    }

    //checks if the user exists
    const userMatch = await prisma.user.findUnique({
      where: {
        id: user.id,
      },
      select: {
        id: true,
        first_name: true,
        password: true,
        email: true,
        plans_purchased_total: true,
        plans_remaining_current: true,
        purchaser_type: true,
        subscription_expires_at: true,
        free_plans_generated: true,
      },
    });

    if (!userMatch) {
      return res.status(401).send({ message: "Invalid login credentials" });
    }

    const passMatch = await bcrypt.compare(password, userMatch.password);
    if (!passMatch) {
      return res.status(401).send({ message: "Password doesn't match" });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        login_count: {
          increment: 1,
        },
        last_login: new Date().toISOString(),
      },
    });

    const token = jwt.sign(
      {
        exp: Math.floor(Date.now() / 1000) + 60 * 60 * 48,
        data: { id: userMatch.id, email: userMatch.email },
      },
      process.env.JWT_SECRET
    );

    // Set HTTP-only cookie
    res.cookie("authToken", token, {
      httpOnly: true,
      secure: req.secure || req.get("x-forwarded-proto") === "https",
      sameSite: "strict",
      maxAge: 48 * 60 * 60 * 1000, // 48 hours (matches JWT expiration)
    });

    res.status(200).json({
      // token: token,
      id: userMatch.id,
      firstName: userMatch.first_name,
      email: userMatch.email,
      plansPurchasedTotal: userMatch.plans_purchased_total,
      plansRemainingCurrent: userMatch.plans_remaining_current,
      purchaserType: userMatch.purchaser_type,
      subscriptionExpiresAt: userMatch.subscription_expires_at,
      freePlansGenerated: userMatch.free_plans_generated,
    });
  } catch (error) {
    console.log(error);
    res.sendStatus(500);
  }
});
// 1: generate a token and expiration date/time, store in DB
// 2: send email to user with link pointing to url/reset-password?token=12913
// 3: User clicks on link, on page load check the param and find the user for that param
// 4: Allow user to update password for that ID

router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    const resetToken = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    console.log("Here is token and expiresAt: ", resetToken, expiresAt);

    const savedToken = await prisma.user.update({
      where: {
        email: email.toLowerCase(),
      },
      data: {
        password_reset_token: resetToken,
        password_reset_token_expires: expiresAt,
      },
    });

    console.log(savedToken);

    if (savedToken.password_reset_token) {
      console.log("About to call sendresetemail...");
      sendResetEmail(resetToken, email);
    }

    res.status(200).json({
      message: "If that email exists, you'll receive a reset link shortly.",
    });
  } catch (error) {
    console.error(error);
  }
});

// Helper function to call send email route in emails.js
const sendResetEmail = async (resetToken, email) => {
  try {
    const sendResetEmailResponse = await fetch(
      `${process.env.BASE_URL}/api/emails/send-password-reset-resend`,
      {
        method: "POST",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({
          token: resetToken,
          email: email,
        }),
      }
    );

    console.log(sendResetEmailResponse);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
};

router.get("/check-reset-token/:token", async (req, res) => {
  try {
    const token = req.params.token;
    console.log("Inside route...");

    // Take in token, find if token exists in User table
    // If token exists, verify that it is not expired
    // If not, send res.status(200).json response to client with email

    const findToken = await prisma.user.findUnique({
      where: {
        password_reset_token: token,
      },
      select: {
        email: true,
        password_reset_token_expires: true,
      },
    });

    // Finds if token exists in table
    if (!findToken) {
      return res.status(404).json({
        error:
          "This email link may have expired. Try to reset your password again.",
      });
    }

    // Finds if token is expired
    const isExpired =
      new Date() > new Date(findToken.password_reset_token_expires);
    if (isExpired) {
      return res
        .status(400)
        .json({ error: "The email link has expired. Try to reset again." });
    }

    res.status(200).json({
      email: findToken.email,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

router.post("/update-password", async (req, res) => {
  try {
    const { password, token } = req.body;

    const user = await prisma.user.findUnique({
      where: {
        password_reset_token: token,
      },
    });

    if (!user) {
      return res.status(404).json({ error: "Invalid or expired token." });
    }

    // Check if token is expired
    const isExpired = new Date() > new Date(user.password_reset_token_expires);
    if (isExpired) {
      return res.status(400).json({ error: "Token has expired" });
    }

    const hashPassword = await bcrypt.hash(password, saltRounds);

    // Update password and clear the reset token
    const updateUserPass = await prisma.user.update({
      where: {
        password_reset_token: token,
      },
      data: {
        password: hashPassword,
        password_reset_token: null,
        password_reset_token_expires: null,
      },
    });

    res.status(200).json({
      message: "Successfully updated password!",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

router.post("/account-update-first-name", verifyToken, async (req, res) => {
  try {
    const { first_name, user_id } = req.body;

    const user = await prisma.user.findUnique({
      where: {
        id: user_id,
      },
    });

    if (!user) return res.status(404).json({ error: "Did not find user." });

    const updateName = await prisma.user.update({
      where: {
        id: user_id,
      },
      data: {
        first_name: first_name,
      },
    });

    res.status(200).json({
      first_name,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

router.post("/account-update-email", verifyToken, async (req, res) => {
  try {
    const { email, user_id } = req.body;

    const user = await prisma.user.findUnique({
      where: {
        id: user_id,
      },
    });

    if (!user) return res.status(404).json({ error: "Did not find user." });

    const isExistingEmail = await prisma.user.findUnique({
      where: {
        email: email.toLowerCase(),
      },
    });

    if (isExistingEmail)
      return res.status(400).json({ error: "That email already exists." });

    const updateEmail = await prisma.user.update({
      where: {
        id: user_id,
      },
      data: {
        email: email.toLowerCase(),
      },
    });

    res.status(200).json({
      email,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

router.post("/account-update-password", verifyToken, async (req, res) => {
  try {
    const { password, user_id } = req.body;

    const user = await prisma.user.findUnique({
      where: {
        id: user_id,
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    const hashPassword = await bcrypt.hash(password, saltRounds);

    // Update password and clear the reset token
    const updateUserPass = await prisma.user.update({
      where: {
        id: user_id,
      },
      data: {
        password: hashPassword,
      },
    });

    res.status(200).json({
      message: "Successfully updated password!",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

router.post("/logout", verifyToken, async (req, res) => {
  res.clearCookie("authToken");
  res.status(200).json({ message: "Logged out successfully" });
});

export default router;
