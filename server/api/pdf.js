import express from "express";
import sgMail from "@sendgrid/mail";
import dotenv from "dotenv";
import verifyToken from "../utilities/verifyToken.mjs";
import React from "react";
import { renderToBuffer } from "@react-pdf/renderer";
import PlanPDFDownloadKnown from "../utilities/PlanPDFDownloadKnown.js";

dotenv.config();
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const router = express.Router();

// TODO: ADD VERIFYTOKEN
router.post("/generate-pdf-known", verifyToken, async (req, res) => {
  try {
    const { plan } = req.body;

    const pdfBuffer = await renderToBuffer(
      React.createElement(PlanPDFDownloadKnown, { plan: plan })
    );

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="travel-plan.pdf"'
    );
    res.send(pdfBuffer);
  } catch (error) {
    console.error("PDF generation error:", error);
    res.status(500).json({ error: "Failed to generate PDF." });
  }
});

export default router;
