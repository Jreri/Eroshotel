import "dotenv/config";
import nodemailer from "nodemailer";
import { Handler } from "@netlify/functions";

// =======================
// Configurable Constants
// =======================
const EMAIL = process.env.SMTP_EMAIL || "yourgmail@gmail.com";
const HOST = process.env.SMTP_HOST || "smtp.gmail.com";
const PORT = Number(process.env.SMTP_PORT) || 587;
const USER = process.env.SMTP_USER;
const PASS = process.env.SMTP_PASS;

// =======================
// Email Transporter
// =======================
const transporter = nodemailer.createTransport({
  host: HOST,
  port: PORT,
  secure: false, // use STARTTLS for port 587
  auth: {
    user: USER,
    pass: PASS,
  },
});

// Reusable mail sender
async function sendMail(options: any) {
  return transporter.sendMail(options);
}

// =======================
// Netlify Function Handler
// =======================
const handler: Handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Method not allowed" }),
    };
  }

  try {
    // Accept both booking and contact form payloads
    const body = JSON.parse(event.body || "{}");

    // Contact form: { name, email, message }
    if (body.name && body.email && body.message) {
      // Send contact form email to admin
      await sendMail({
        from: `"Eros Hotel Contact" <${EMAIL}>`,
        to: EMAIL,
        subject: "New Contact Form Submission",
        html: `
          <div>
            <h2>New Contact Form Submission</h2>
            <p><strong>Name:</strong> ${body.name}</p>
            <p><strong>Email:</strong> ${body.email}</p>
            <p><strong>Message:</strong><br/>${body.message}</p>
          </div>
        `,
      });

      return {
        statusCode: 200,
        body: JSON.stringify({ success: true, msg: "Email received!" }),
      };
    }

    // Booking form: { customerName, email, customerPhone, roomType, formattedCheckIn, formattedCheckOut, price }
    const {
      customerName,
      email,
      customerPhone,
      roomType,
      formattedCheckIn,
      formattedCheckOut,
      price,
    } = body;

    if (
      customerName &&
      email &&
      customerPhone &&
      roomType &&
      formattedCheckIn &&
      formattedCheckOut &&
      price
    ) {
      // Customer Email
      await sendMail({
        from: `"Eros Hotel" <${EMAIL}>`,
        to: email,
        subject: "Your Booking Confirmation - Eros Hotel",
        html: `
          <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 650px; margin: auto; border-radius: 12px; overflow: hidden; box-shadow: 0 6px 20px rgba(0,0,0,0.1);">
            <div style="background: linear-gradient(90deg, #b794f4, #6b46c1); padding: 30px; text-align: center; color: white;">
              <h1 style="margin: 0; font-size: 28px;">Booking Confirmed!</h1>
              <p style="margin-top: 8px; font-size: 16px;">Thank you, ${customerName}</p>
            </div>
            <div style="background-color: #fff; padding: 30px;">
              <h2 style="color: #2c3e50; margin-top: 0;">Reservation Details</h2>
              <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                <tr style="background-color: #f7f7f7;">
                  <td style="padding: 12px; font-weight: bold;">Room Type</td>
                  <td style="padding: 12px;">${roomType}</td>
                </tr>
                <tr>
                  <td style="padding: 12px; font-weight: bold;">Check-In</td>
                  <td style="padding: 12px;">${formattedCheckIn}</td>
                </tr>
                <tr style="background-color: #f7f7f7;">
                  <td style="padding: 12px; font-weight: bold;">Check-Out</td>
                  <td style="padding: 12px;">${formattedCheckOut}</td>
                </tr>
                <tr>
                  <td style="padding: 12px; font-weight: bold;">Price</td>
                  <td style="padding: 12px;">${price}</td>
                </tr>
              </table>
              <p style="margin-top: 25px; font-size: 16px; color: #34495e;">
                We look forward to welcoming you at <strong>Eros Hotel</strong>. For inquiries, contact us at 
                <a href="mailto:${EMAIL}" style="color: #6b46c1;">${EMAIL}</a>.
              </p>
            </div>
            <div style="background-color: #f1f1f1; text-align: center; padding: 15px; color: #7f8c8d; font-size: 13px;">
              &copy; ${new Date().getFullYear()} Eros Hotel. All rights reserved.
            </div>
          </div>
        `,
      });

      // Admin Email
      await sendMail({
        from: `"Eros Hotel Booking" <${EMAIL}>`,
        to: EMAIL,
        subject: "New Booking Received - Eros Hotel",
        html: `
          <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 650px; margin: auto; border-radius: 12px; overflow: hidden; box-shadow: 0 6px 20px rgba(0,0,0,0.1);">
            <div style="background: linear-gradient(90deg, #f56565, #c53030); padding: 30px; text-align: center; color: white;">
              <h1 style="margin: 0; font-size: 28px;">New Booking Received!</h1>
            </div>
            <div style="background-color: #fff; padding: 30px;">
              <h2 style="color: #2c3e50; margin-top: 0;">Customer & Booking Details</h2>
              <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                <tr style="background-color: #f7f7f7;">
                  <td style="padding: 12px; font-weight: bold;">Customer Name</td>
                  <td style="padding: 12px;">${customerName}</td>
                </tr>
                <tr>
                  <td style="padding: 12px; font-weight: bold;">Email</td>
                  <td style="padding: 12px;">${email}</td>
                </tr>
                <tr style="background-color: #f7f7f7;">
                  <td style="padding: 12px; font-weight: bold;">Phone</td>
                  <td style="padding: 12px;">${customerPhone}</td>
                </tr>
                <tr>
                  <td style="padding: 12px; font-weight: bold;">Room Type</td>
                  <td style="padding: 12px;">${roomType}</td>
                </tr>
                <tr style="background-color: #f7f7f7;">
                  <td style="padding: 12px; font-weight: bold;">Check-In</td>
                  <td style="padding: 12px;">${formattedCheckIn}</td>
                </tr>
                <tr>
                  <td style="padding: 12px; font-weight: bold;">Check-Out</td>
                  <td style="padding: 12px;">${formattedCheckOut}</td>
                </tr>
                <tr>
                  <td style="padding: 12px; font-weight: bold;">Price</td>
                  <td style="padding: 12px;">${price}</td>
                </tr>
              </table>
              <p style="margin-top: 25px; font-size: 16px; color: #34495e;">
                Please ensure the customer is prepared for their stay. Check all booking details carefully.
              </p>
            </div>
            <div style="background-color: #f1f1f1; text-align: center; padding: 15px; color: #7f8c8d; font-size: 13px;">
              &copy; ${new Date().getFullYear()} Eros Hotel Admin.
            </div>
          </div>
        `,
      });

      return {
        statusCode: 200,
        body: JSON.stringify({ success: true, message: "✅ Emails sent successfully" }),
      };
    }

    // If neither contact nor booking payload
    return {
      statusCode: 400,
      body: JSON.stringify({ success: false, error: "Invalid request body" }),
    };
  } catch (error: any) {
    console.error("❌ Error sending email:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ success: false, error: error.message }),
    };
  }
};

export { handler };
