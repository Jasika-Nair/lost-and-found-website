const nodemailer = require('nodemailer');

let transporter;

// Never let a mail problem break the request that triggered it.
module.exports = async function sendEmail(to, subject, text) {
  if (!to) return;
  if (!process.env.SMTP_HOST) {
    if (process.env.NODE_ENV !== 'test') console.log(`[email skipped] to=${to} subject="${subject}"`);
    return;
  }
  try {
    transporter ||= nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    await transporter.sendMail({ from: process.env.MAIL_FROM, to, subject, text });
  } catch (err) {
    console.error('Email failed:', err.message);
  }
};
