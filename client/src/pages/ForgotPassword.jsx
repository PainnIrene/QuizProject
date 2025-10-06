// src/pages/ForgotPassword.jsx
import { useState } from "react";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const [showContinueOption, setShowContinueOption] = useState(false);
  const [waitTime, setWaitTime] = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setShowContinueOption(false); // Reset state

    try {
      const res = await fetch(
        process.env.REACT_APP_API_URL + "/auth/password-resets",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        }
      );

      const data = await res.json();

      // Xử lý trường hợp code đã được gửi trước đó
      if (res.status === 429) {
        setWaitTime(data.retryAfter);
        setShowContinueOption(true);
        toast.error(data.message);
        // Ở LẠI TRANG HIỆN TẠI - không navigate
        return;
      }

      if (!res.ok) throw new Error(data.message);

      // THÀNH CÔNG → CHUYỂN SANG TRANG RESET PASSWORD
      toast.success("Code sent to email!");
      navigate("/reset-password", { state: { email } });
    } catch (err) {
      toast.error(err.message || "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinueWithExistingCode = () => {
    navigate("/reset-password", { state: { email } });
  };

  // Format time display (mm:ss)
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center pt-20 px-4">
      <div className="bg-white/10 backdrop-blur-md p-8 rounded-xl w-full max-w-md">
        <h2 className="text-2xl font-bold text-white mb-6 text-center">
          Forgot Password
        </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-400 focus:outline-none focus:border-blue-400/50"
            placeholder="Enter your email"
            required
          />

          {showContinueOption && (
            <div className="p-4 bg-blue-500/15 backdrop-blur-sm rounded-lg border border-blue-400/30 shadow-lg">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 mt-0.5">
                  <svg
                    className="w-5 h-5 text-blue-300"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="flex-1">
                  <h4 className="text-blue-200 font-medium mb-1">
                    Code Already Sent!
                  </h4>
                  <p className="text-blue-100/80 text-sm mb-3">
                    A reset code was already sent to your email. You can use the
                    existing code or wait{" "}
                    <span className="font-mono text-blue-200 font-semibold">
                      {formatTime(waitTime)}
                    </span>{" "}
                    to send a new one.
                  </p>
                  <button
                    type="button"
                    onClick={handleContinueWithExistingCode}
                    className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-green-500 to-emerald-500 text-white font-medium hover:from-green-600 hover:to-emerald-600 transition-all duration-200 shadow-md hover:shadow-lg"
                  >
                    Use existing code
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* NÚT LUÔN ENABLE (trừ khi đang loading) */}
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-3 rounded-lg font-semibold transition-all duration-200 ${
              isLoading
                ? "bg-gray-500/50 text-gray-300 cursor-not-allowed"
                : "bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600 shadow-md hover:shadow-lg"
            }`}
          >
            {isLoading ? "Sending..." : "Send Reset Code"}
          </button>
        </form>

        {/* Back to login link */}
        <div className="mt-6 text-center">
          <button
            onClick={() => navigate("/login")}
            className="text-blue-300 hover:text-blue-200 text-sm transition-colors duration-200"
          >
            ← Back to Login
          </button>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
