import express from "express";
// import sgMail from "@sendgrid/mail";
import dotenv from "dotenv";
import verifyToken from "../utilities/verifyToken.mjs";
import { Resend } from "resend";

dotenv.config();
// sgMail.setApiKey(process.env.SENDGRID_API_KEY);
const resend = new Resend(process.env.RESEND_API_KEY);

const router = express.Router();

// <h1 style="color: #113a67; margin: 0; font-family: 'Parkinsans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-weight: 700;">Planible</h1>

// ====== RESEND EMAIL ROUTES ======

// Sends plan invite to other travelers
router.post("/send-plan-invites-resend", verifyToken, async (req, res) => {
  try {
    const { emails, planData, senderName, senderEmail, imageUrl } = req.body;

    if (!emails || !emails.length) {
      return res.status(400).json({
        success: false,
        message: "No emails provided",
      });
    }

    // Create the email template
    const emailPromises = emails.map(async (email) => {
      const { data, error } = await resend.emails.send({
        from: "Planible <hello@planible.co>",
        to: email,
        subject: `${senderName} shared a travel plan with you!`,
        html: `
          <html>
            <head>
              <link href="https://fonts.googleapis.com/css2?family=Parkinsans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
              <style>
                * {
                  font-family: 'Parkinsans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
                }
              </style>
            </head>
            <body style="margin: 0; padding: 0; font-family: 'Parkinsans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
              <div style="font-family: 'Parkinsans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="text-align: center; margin-bottom: 30px;">
                  <img src="http://planible.co/assets/planible_logo_dark.png" style="width: 150px" />
                </div>
                
                <h2 style="color: #333; font-family: 'Parkinsans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-weight: 600;">You've been invited to view a travel plan at Planible.co! ✈️</h2>
                <p style="font-size: 16px; color: #555; font-family: 'Parkinsans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-weight: 400;">
                  <strong style="font-weight: 600;">${senderName} (${senderEmail})</strong> has shared their travel plan for 
                  <strong style="color: #113a67; font-weight: 600;">${
                    planData.destination
                  }</strong> with you.
                </p>
                
                <div style="background-color: #f8f9fa; padding: 25px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #f7bc21;">
                  <h3 style="margin-top: 0; color: #113a67; font-family: 'Parkinsans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-weight: 600;">Plan Details:</h3>
                  <p style="margin: 8px 0; font-family: 'Parkinsans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-weight: 400;"><strong style="font-weight: 600;">Destination:</strong> ${
                    planData.destination
                  }</p>
                  ${
                    imageUrl
                      ? `
                  <div style="margin: 15px 0;">
                    <img src="${imageUrl}" 
                         alt="${planData.destination}" 
                         style="max-width: 100%; height: auto; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);" />
                  </div>
                  `
                      : ""
                  }
                </div>
                
                <div style="text-align: center; margin: 30px 0;">
                  <a href="${
                    process.env.FRONTEND_URL || "http://localhost:5173"
                  }/plans/${
          planData.planID
        }" style="background-color: #4a90e2; color: white; padding: 15px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: 600; font-size: 16px; font-family: 'Parkinsans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                    View Travel Plan
                  </a>
                </div>
                
                <p style="color: #666; margin-top: 30px; font-family: 'Parkinsans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-weight: 400;">
                  Happy travels! 
                </p>
                <p style="color: #666; font-family: 'Parkinsans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-weight: 400;">
                  - The Planible Team
                </p>
                
                <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                <p style="font-size: 12px; color: #999; text-align: center; font-family: 'Parkinsans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-weight: 400;">
                  This email was sent because ${senderName} shared a travel plan with you.
                </p>
              </div>
            </body>
          </html>
        `,
        text: `${senderName} has shared their travel plan for ${
          planData.destination
        } with you! 

View the plan at: ${
          process.env.FRONTEND_URL || "http://localhost:5173"
        }/plans/${planData.planID}

Happy travels!
- The Planible Team`,
      });

      if (error) {
        console.error("Resend error:", error);
        throw error;
      }

      return data;
    });

    await Promise.all(emailPromises);

    res.status(200).json({
      success: true,
      message: `Invites sent to ${emails.length} email(s)`,
      emailsSent: emails.length,
    });
  } catch (error) {
    console.error("Error sending emails:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send email invites",
      error: error.message,
    });
  }
});

// SEND EMAIL TO USER FOR PASSWORD RESET
router.post("/send-password-reset-resend", async (req, res) => {
  try {
    console.log("Hitting the send-password-reset email route...");
    const { token, email } = req.body;

    if (!token || !email) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: token and email",
      });
    }

    // Create the email template
    const { data, error } = await resend.emails.send({
      to: email,
      from: "Planible <noreply@planible.co>",
      subject: "Reset your Planible password",
      html: `<html>
    <head>
      <link href="https://fonts.googleapis.com/css2?family=Parkinsans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    </head>
    <body style="font-family: 'Parkinsans', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; text-align: center">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #113a67; margin: 0; font-weight: 700;">Planible</h1>
      </div>
      <h2>Reset Your Password</h2>
      <p>Click the button below to reset your password:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${process.env.FRONTEND_URL}/reset-password?token=${token}" 
           style="background-color: #113a67; color: white; padding: 15px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: 600;">
          Reset Password
        </a>
      </div>
      <p style="color: #666;">If you didn't request this, you can safely ignore this email.</p>
    </body>
  </html>`,
      text: `Reset your password by visiting: ${process.env.FRONTEND_URL}/reset-password?token=${token}`,
    });

    if (error) {
      return res.status(400).json({ error });
    }

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Error sending emails:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send reset email",
      error: error.message,
    });
  }
});

// SEND PURCHASE CONFIRMATION EMAIL TO USER
router.post("/send-purchase-confirmation", verifyToken, async (req, res) => {
  try {
    console.log("Hitting the purchase confirmation email route...");
    const { email, planId, imgUrl, destination } = req.body;

    console.log("Here is imgURL:", imgUrl);
    const currentDate = new Date().toLocaleDateString("en-US", {
      month: "numeric",
      day: "numeric",
      year: "2-digit",
    });

    if (!email || !planId) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    // Create the email template
    const { data, error } = await resend.emails.send({
      to: email,
      bcc: "ted.schuster@gmail.com",
      from: "Planible <hello@planible.co>",
      subject: "Your Planible travel plan",
      html: `<!DOCTYPE html>
<html>
<head>
    <style>
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600&display=swap');
        body {
            font-family: "Poppins", Arial, sans-serif;
            color: #1a252b;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }
        .contentContainer {
          text-align: center;
        }
        .header {
            text-align: center;
        }
        .topContentContainer {
          background-color: #f7f5f4;
          padding: 25px 15px;
          text-align: center;
          width: 90%;
          max-width: 600px;
          margin: 0 auto;
        }
        .content {
            padding: 10px;
            border-radius: 0 0 8px 8px;
        }
        .confirmationBox {
          margin: 5px 0 30px 0;
        }
        .confirmationBox p {
            margin: 0;
        }
        .button {
            background-color: #4a90e2;
            color: white;
            padding: 12px 24px;
            text-decoration: none;
            border-radius: 6px;
            display: inline-block;
            margin: 10px 0;
        }
        .bottomContentContainer {
          width: 90%;
          max-width: 600px;
          margin: 0 auto;
          text-align: left;
        }
        .bottomContentContainer * {
          font-size: 16px;
        }
        .details {
            margin: 20px 0;
        }
        .planList {
          margin: 10px 0;
          font-size: 16px;
          text-align: left;
        }
        .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            font-size: 12px;
            color: #6b7280;
        }
        .divider {
          height: 2px;
          background: linear-gradient(90deg, #78aeebff, #4a90e2, #3b72e7ff);
          margin: 0;
          width: 300px;
          margin: 40px auto;
        }
    </style>
</head>
<body>
  <div class="contentContainer">
    <div class="topContentContainer">
      <div style="text-align: center; margin-bottom: 20px;">
          <img src="http://planible.co/assets/planible_logo_dark.png" style="width: 150px; margin: 15px 0" />
      </div>

      <h1 style="font-size: 22px; margin: 18px">You've got a travel guide for ${destination}</h1>

      <div style="margin: 15px 0;">
        ${
          imgUrl
            ? `
              <div style="margin: 15px 0;">
                <img src="${imgUrl}" 
                      alt="${destination}" 
                      style="max-width: 400px; width: 90%; height: auto; border-radius: 8px; box-shadow: 1px 2px 8px rgba(0,0,0,0.3);" />
              </div>
              `
            : ""
        }
      </div>

      <a href="https://planible.co/plans/${planId}" class="button" style="color: white; font-size: 16px;"><strong>Go to your plan</strong></a>
      
      <div class="divider"></div>
      <h2 style="margin: 20px 0 5px 0; font-size: 20px; text-align: left; padding: 0 10px">Get the most out of your plan:</h2>
      <div style="margin: 10px 0; padding: 0 15px;">
          <div class="planList">• Access your guide anytime at <a href="https://planible.co/plans/${planId}">planible.co/plans/${planId}</a></div>
          <div class="planList">• Download your recommendations for offline viewing</div>
          <div class="planList">• Share with your travel companions using the invite feature</div>
          <div class="planList">• Customize and edit recommendations as needed</div>
      </div>
    </div>

    <div class="bottomContentContainer">

      <div class="confirmationBox">
        <h3 style="margin: 20px 0 5px 0;">Order details:</h3>
        <p>Confirmation Number: <strong>${planId}</strong></p>
        <p>Date: <strong>${currentDate}</strong></p>
      </div>

      <p>Questions about your recommendations? Contact us at <a href="mailto:support@planible.co">support@planible.co</a></p>
      <p>Have an amazing trip!</p>
      <p>The Planible Team</p>

      <div class="footer">
          <p style="font-size: 12px">Planible | Far West LLC<br>
          This email confirms your purchase of personalized vacation recommendations.<br>
        </p>
      </div>
    </div>
  </div>
  
</body>
</html>`,
    });

    if (error) {
      return res.status(400).json({ error });
    }

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Error sending emails:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send confirmation email",
      error: error.message,
    });
  }
});

export async function sendEmailNotification(paymentData) {
  try {
    console.log("inside sendEmailNotification...");
    console.log(
      "here is amount_total in paymentData: ",
      paymentData.amount_total
    );

    // Create the email template
    const { data, error } = await resend.emails.send({
      to: "ted.schuster@gmail.com",
      from: "Planible <noreply@planible.co>",
      subject: "Notification: a Planible purchase was made via Stripe",
      html: `<html>
    <head>
      <link href="https://fonts.googleapis.com/css2?family=Parkinsans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    </head>
    <body style="font-family: 'Parkinsans', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; text-align: center">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #113a67; margin: 0; font-weight: 700;">Planible purhcase w/Stripe</h1>
        <p>Here is the subtotal (cost of plans): ${paymentData.amount_subtotal}</p>
        <p>Here is the amount actually paid (if a code was used): ${paymentData.amount_total}</p>
      </div>
      
    </body>
  </html>`,
    });

    if (error) {
      return res.status(400).json({ error });
    }

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Error sending emails:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send reset email",
      error: error.message,
    });
  }
}

export default router;
