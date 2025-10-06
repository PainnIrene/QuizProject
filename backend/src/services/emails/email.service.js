// src/services/emails/email.service.js
import transporter from "../../configs/mail.config.js";

async function sendEmail({ to, subject, html, text }) {
  const mailOptions = {
    from: `"iPaine" <${process.env.MAIL_USER}>`,
    to,
    subject,
    text,
    html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("✅ Email sent:", info.messageId);
    return info;
  } catch (error) {
    console.error("❌ Failed to send email:", error);
    throw error;
  }
}

export { sendEmail };
