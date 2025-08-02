import express from "express";
const router = express.Router();

import pkg from "@prisma/client";
const { PrismaClient } = pkg;

import verifyToken from "../utilities/verifyToken.mjs";
import crypto from "crypto";

const prisma = new PrismaClient();

export default router;
