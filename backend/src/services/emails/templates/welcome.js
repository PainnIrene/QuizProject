function welcomeTemplate({ name }) {
  return {
    subject: `🚀 Welcome to Galaxy Quiz, ${name}!`,
    html: `
      <div style="font-family: 'Segoe UI', sans-serif; background-color: #0b1120; color: #f1f5f9; padding: 24px; border-radius: 12px;">
        <div style="text-align: center;">
          <img src="https://img.ipaine.com/quiz-project-general/astronaut.png" alt="Galaxy Bear" style="width: 120px; margin-bottom: 16px;" />
          <h1 style="font-size: 24px;">Welcome, ${name}!</h1>
          <p style="font-size: 16px;">You’ve just landed in the world of <strong>Galaxy Quiz</strong> 🌌</p>
        </div>

        <hr style="border: none; border-top: 1px solid #334155; margin: 20px 0;" />

        <p>Ready to explore quizzes across the universe?</p>
        <ul style="padding-left: 20px;">
          <li>👾 <strong>Solo Mode</strong>: Challenge yourself anytime</li>
          <li>🛸 <strong>Host Game</strong>: Invite your friends to battle brains</li>
          <li>🔗 <strong>Join Game</strong>: Use a 6-digit code and jump right in</li>
        </ul>

        <div style="text-align: center; margin: 24px 0;">
          <a href="https://ipaine.com/start" style="background-color: #6366f1; padding: 12px 20px; color: #fff; text-decoration: none; border-radius: 6px; font-weight: bold;">
            Start Your Adventure
          </a>
        </div>

        <p>If you have any questions, cosmic anomalies, or feedback, just reply to this email or contact us at 
          <a href="mailto:support@ipaine.com" style="color: #7dd3fc;">support@ipaine.com</a>.</p>

        <p style="font-size: 13px; color: #94a3b8;">✨ This message was sent to you because you signed up on Galaxy Quiz.</p>
      </div>
    `,
  };
}

export default welcomeTemplate;
