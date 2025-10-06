// 📁 components/VerifyEmailDialog.jsx
import { useEffect, useState, useRef } from "react";
import {
  FaCheckCircle,
  FaClock,
  FaTimes,
  FaPaperPlane,
  FaEnvelope,
  FaShieldAlt,
} from "react-icons/fa";
import { toast } from "react-hot-toast";

export default function VerifyEmailDialog({ email, onClose, onVerifySuccess }) {
  const [code, setCode] = useState("");
  const [status, setStatus] = useState("idle");
  const [countdown, setCountdown] = useState(0);
  const [isSending, setIsSending] = useState(false);
  const hasInitialized = useRef(false);

  const sendCode = async () => {
    // Prevent duplicate requests
    if (isSending) {
      return;
    }

    setIsSending(true);
    try {
      const res = await fetch(
        `${process.env.REACT_APP_API_URL}/auth/email-verifications`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ email }),
        }
      );

      const data = await res.json();
      if (res.ok) {
        toast.success("Verification code sent");
        setStatus("sent");
        setCountdown(300); // default 5 minutes if backend doesn't return
        if (data.retryAfter) setCountdown(data.retryAfter);
      } else {
        toast.error(data.message || "Failed to send code");
        if (data.retryAfter) setCountdown(data.retryAfter);
      }
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSending(false);
    }
  };

  const verifyCode = async () => {
    try {
      const res = await fetch(
        `${process.env.REACT_APP_API_URL}/auth/email-verifications/verify`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, code }),
        }
      );
      const data = await res.json();
      if (res.ok) {
        toast.success("Email verified successfully");
        onClose();
        // Call callback to refresh user data
        if (onVerifySuccess) {
          onVerifySuccess();
        }
      } else {
        toast.error(data.message || "Invalid code");
      }
    } catch (err) {
      toast.error("Verification failed");
    }
  };

  useEffect(() => {
    // Only send code once when component mounts
    if (!hasInitialized.current) {
      hasInitialized.current = true;
      sendCode();
    }
  }, []);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-lg flex items-center justify-center z-50 p-4">
      <div className="relative bg-white/10 backdrop-blur-md rounded-2xl p-6 w-full max-w-lg shadow-2xl border border-white/20">
        {/* Close Button */}
        <button
          className="absolute top-4 right-4 text-white/70 hover:text-white bg-white/10 rounded-full p-2 shadow-lg transition-all hover:scale-110"
          onClick={onClose}
        >
          <FaTimes className="text-xl" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="flex justify-center mb-4">
            <div className="bg-gradient-to-r from-purple-500 to-blue-500 rounded-full p-3 shadow-lg">
              <FaShieldAlt className="text-2xl text-white" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400 mb-2">
            Verify Your Email
          </h3>
          <p className="text-white/70 text-sm">
            We've sent a verification code to your email address
          </p>
        </div>

        {/* Email Display */}
        <div className="bg-white/5 rounded-xl p-4 mb-6 border border-white/10">
          <div className="flex items-start gap-3">
            <FaEnvelope className="text-purple-400 text-lg mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0 overflow-hidden">
              <p className="text-white/60 text-sm mb-1">Email address</p>
              <p className="text-white font-semibold break-all leading-tight">
                {email}
              </p>
            </div>
          </div>
        </div>

        {/* Code Input */}
        <div className="mb-6">
          <label className="block text-white/80 font-semibold mb-3">
            Verification Code
          </label>
          <input
            type="text"
            placeholder="Enter 6-digit code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full bg-white/10 text-white px-5 py-4 rounded-xl border border-white/20 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 outline-none transition-all text-lg shadow-inner text-center font-mono tracking-widest"
            maxLength={8}
          />
        </div>

        {/* Verify Button */}
        <button
          onClick={verifyCode}
          disabled={!code.trim()}
          className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg transition-all transform hover:scale-105 flex items-center justify-center gap-2 mb-4 ${
            code.trim()
              ? "bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:shadow-xl"
              : "bg-gray-500 text-gray-300 cursor-not-allowed"
          }`}
        >
          <FaCheckCircle /> Verify Code
        </button>

        {/* Resend Section */}
        {countdown > 0 ? (
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 text-white/70 mb-2">
              <FaClock className="text-yellow-400" />
              <span>Wait</span>
              <span className="font-bold text-purple-400">
                {Math.floor(countdown / 60)}:
                {(countdown % 60).toString().padStart(2, "0")}
              </span>
              <span>to resend</span>
            </div>
          </div>
        ) : (
          <button
            onClick={sendCode}
            disabled={isSending}
            className={`w-full text-center font-semibold flex items-center justify-center gap-2 transition-colors py-2 ${
              isSending
                ? "text-gray-400 cursor-not-allowed"
                : "text-purple-400 hover:text-purple-300"
            }`}
          >
            <FaPaperPlane /> {isSending ? "Sending..." : "Resend Code"}
          </button>
        )}

        {/* Status Message */}
        {status === "sent" && (
          <div className="mt-4 p-3 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl border border-green-500/30">
            <div className="flex items-center gap-2 text-green-400 font-semibold justify-center">
              <FaCheckCircle className="text-lg" /> Code sent successfully!
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
