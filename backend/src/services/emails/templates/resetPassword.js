function resetPasswordTemplate({ name, resetLink, code }) {
  return {
    subject: "Reset your iPaine password",
    html: `
      <div style="font-family: 'Segoe UI', sans-serif; background-color: #0b1120; color: #f1f5f9; padding: 24px; border-radius: 12px; max-width: 600px; margin: auto;">
        <div style="text-align: center;">
          <img src="https://img.ipaine.com/quiz-project-general/astronaut.png" alt="Reset Password" style="width: 80px; margin-bottom: 16px;" />
          <h1 style="font-size: 22px;">Hi, ${name}!</h1>
          <p style="font-size: 16px;">We received a request to reset your <strong>iPaine</strong> password 🔐</p>
        </div>

        <hr style="border: none; border-top: 1px solid #334155; margin: 20px 0;" />

        <p style="text-align: center; font-size: 16px;">
          Click the button below to reset your password:
        </p>

        <div style="text-align: center; margin: 24px 0;">
          <a href="${resetLink}" style="background-color: #3b82f6; padding: 14px 28px; color: #fff; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
            🔄 Reset Password
          </a>
        </div>

        <p style="text-align: center; font-size: 14px;">
          Or paste this link in your browser:<br />
          <a href="${resetLink}" style="color: #60a5fa; word-break: break-word;">${resetLink}</a>
        </p>

        <p style="text-align: center; font-size: 16px; margin-top: 32px;">Your reset code:</p>
        <div style="background-color: #1e293b; padding: 18px 24px; font-size: 26px; text-align: center; font-weight: bold; font-family: 'Courier New', monospace; border-radius: 8px; margin: 20px auto; width: fit-content;">
          ${code}
        </div>

        <p style="font-size: 13px; color: #94a3b8; text-align: center;">
          This code and link will expire in 60 minutes.
        </p>
      </div>
    `,
  };
}

export default resetPasswordTemplate;
