function changeEmailTemplate({
  name,
  currentEmail,
  newEmail,
  confirmLink,
  code,
}) {
  return {
    subject: "🔄 Confirm your email change request",
    html: `
      <div style="font-family: 'Segoe UI', sans-serif; background-color: #0b1120; color: #f1f5f9; padding: 24px; border-radius: 12px; max-width: 600px; margin: auto;">
        <div style="text-align: center;">
          <img src="https://img.ipaine.com/quiz-project-general/change-email.png" alt="Change Email" style="width: 80px; margin-bottom: 16px;" />
          <h1 style="font-size: 22px; margin: 8px 0;">Hello, ${name}!</h1>
          <p style="font-size: 16px;">We received a request to change your email address on <strong>Galaxy Quiz</strong> 🌌</p>
        </div>

        <hr style="border: none; border-top: 1px solid #334155; margin: 20px 0;" />

        <div style="background-color: #1e293b; padding: 16px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 8px 0; font-size: 14px; color: #94a3b8;">Current Email:</p>
          <p style="margin: 8px 0; font-weight: bold; color: #fbbf24;">${currentEmail}</p>
          <p style="margin: 8px 0; font-size: 14px; color: #94a3b8;">New Email:</p>
          <p style="margin: 8px 0; font-weight: bold; color: #10b981;">${newEmail}</p>
        </div>

        <p style="font-size: 16px; text-align: center;">To confirm this change, use this verification code:</p>
        <div style="background-color: #1e293b; padding: 18px 24px; font-size: 26px; text-align: center; font-weight: bold; font-family: 'Courier New', monospace; border-radius: 8px; margin: 20px auto; width: fit-content;">
          ${code}
        </div>

        <p style="text-align: center; margin-top: 24px;">Or simply click below to confirm:</p>
        <div style="text-align: center; margin: 24px 0;">
          <a href="${confirmLink}" style="background-color: #10b981; padding: 14px 28px; color: #fff; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
            ✅ Confirm Email Change
          </a>
        </div>

        <p style="font-size: 14px; color: #94a3b8; text-align: center;">
          🔐 If you didn't request this change, please ignore this email and your email will remain unchanged.
        </p>
        
        <p style="font-size: 14px; color: #94a3b8; text-align: center; margin-top: 16px;">
          ⏰ This link will expire in 15 minutes for security reasons.
        </p>
      </div>
    `,
  };
}

export default changeEmailTemplate;
