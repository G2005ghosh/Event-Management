const nodemailer = require('nodemailer');
require('dotenv').config();

async function testEmail() {
  console.log("Host:", process.env.SMTP_HOST);
  console.log("User:", process.env.SMTP_USER);
  console.log("Pass:", process.env.SMTP_PASS ? "Set (length: " + process.env.SMTP_PASS.length + ")" : "missing");
  
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || '"Gatherly Events" <noreply@gatherly.events>',
      to: process.env.SMTP_USER, // send to self
      subject: "Test Email from Gatherly",
      html: "<b>It works!</b>",
    });
    console.log("Success! Message ID:", info.messageId);
  } catch (err) {
    console.error("Failed to send:", err);
  }
}

testEmail();
