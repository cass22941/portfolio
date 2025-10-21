import express from "express";
import cors from "cors";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();
// ------------------ SANITY CHECKS FOR EMAIL CREDS ------------------
if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
  console.warn("⚠️ .env missing EMAIL_USER or EMAIL_PASS");
} else {
  if (!/@/.test(process.env.EMAIL_USER)) {
    console.warn("⚠️ EMAIL_USER doesn't look like a valid email:", process.env.EMAIL_USER);
  }
  // Google App Passwords are 16 chars with no spaces
  if (/\s/.test(process.env.EMAIL_PASS) || (process.env.EMAIL_PASS.length !== 16 && process.env.EMAIL_PASS.length !== 0)) {
    console.warn("⚠️ EMAIL_PASS may be invalid — use the 16‑char Google App Password with no spaces.");
  }
}
const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// serve favicon to avoid console 404
app.get("/favicon.ico", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/favicon.ico"), (err) => {
    if (err) res.status(404).end();
  });
});

// ------------------ CONTACT FORM API ------------------
    // verify connection/auth before attempting to send
    app.post("/api/contact", async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ success: false, error: "All fields required" });
  }

  try {
    // changed: use explicit SMTP config and verify to get clearer auth errors
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true, // true for 465, false for 587
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.verify();

    await transporter.sendMail({
      from: email,
      to: process.env.EMAIL_USER,
      subject: `Portfolio Contact: ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
    });

    console.log("✅ Email sent from:", email);
    res.json({ success: true });
  } catch (error) {
    console.error("❌ Email send error:", error);
    // return the real error message for debugging (remove in production)
    res.status(500).json({ success: false, error: error && error.message ? error.message : "Failed to send message" });
  }
});
// ------------------ SERVE FRONTEND ------------------
app.use(express.static(path.join(__dirname, "../frontend")));

// ------------------ SPA FALLBACK (SAFE) ------------------
// Only send index.html for paths that do not contain a dot (exclude CSS/JS/images)
app.get(/^[^\.]+$/, (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// ------------------ START SERVER ------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
