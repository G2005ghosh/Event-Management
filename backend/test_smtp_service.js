const nodemailer = require('nodemailer');
require('dotenv').config();

async function testEmail() {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || '"Gatherly Events" <noreply@gatherly.events>',
      to: process.env.SMTP_USER, // send to self
      subject: "Test Email from Gatherly via Service",
      html: "<b>It works!</b>",
    });
    console.log("Success! Message ID:", info.messageId);
  } catch (err) {
    console.error("Failed to send:", err);
  }
}

testEmail();
