import express from "express";
import sgMail from "@sendgrid/mail";
import dotenv from "dotenv";
import verifyToken from "../utilities/verifyToken.mjs";
import React from "react";
import { renderToBuffer } from "@react-pdf/renderer";
import PlanPDFDownloadKnown from "../utilities/PlanPDFDownloadKnown.js";
import PlanPDFDownloadUnknown from "../utilities/PlanPDFDownloadUnknown.js";

dotenv.config();
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const router = express.Router();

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

router.post("/generate-pdf-unknown", verifyToken, async (req, res) => {
  try {
    const { plan_data, imgURL } = req.body;
    console.log("This is plan_data inside the route:", plan_data);

    const pdfBuffer = await renderToBuffer(
      React.createElement(PlanPDFDownloadUnknown, {
        plan_data: plan_data,
        imgURL: imgURL,
      })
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
