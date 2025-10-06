// src/pages/VerifyEmail.jsx
import { useEffect, useState, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { FaCheckCircle, FaTimes, FaSpinner } from "react-icons/fa";

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("verifying");
  const hasVerified = useRef(false); // ✅ Prevent double call

  useEffect(() => {
    const code = searchParams.get("code");
    const email = searchParams.get("email");

    if (!code || !email) {
      setStatus("error");
      toast.error("Invalid verification link");
      return;
    }

    // ✅ Prevent double API call
    if (hasVerified.current) return;
    hasVerified.current = true;

    verifyEmail(code, email);
  }, [searchParams]);

  const verifyEmail = async (code, email) => {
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
        setStatus("success");
        toast.success(data.message || "Email verified successfully!");
      } else {
        setStatus("error");
        toast.error(data.message || "Verification failed");
      }
    } catch (err) {
      setStatus("error");
      toast.error("Network error");
      console.error("Verification error:", err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center pt-20 px-4">
      <div className="bg-white/10 backdrop-blur-md p-8 rounded-xl w-full max-w-md text-center">
        {status === "verifying" && (
          <div>
            <FaSpinner className="animate-spin text-4xl text-blue-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">
              Verifying Email...
            </h2>
            <p className="text-white/70">
              Please wait while we verify your email address.
            </p>
          </div>
        )}

        {status === "success" && (
          <div>
            <div className="bg-green-500 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <FaCheckCircle className="text-2xl text-white" />
            </div>
            <h2 className="text-2xl font-bold text-green-400 mb-2">
              Email Verified! ✅
            </h2>
            <p className="text-white/70 mb-6">
              Your email has been successfully verified. You can now log in to
              your account.
            </p>
            <div className="space-y-3">
              <button
                onClick={() => navigate("/login")}
                className="w-full py-3 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
              >
                Go to Login
              </button>
              <button
                onClick={() => navigate("/")}
                className="w-full py-3 bg-white/10 text-white rounded-lg font-semibold hover:bg-white/20 transition-all"
              >
                Back to Home
              </button>
            </div>
          </div>
        )}

        {status === "error" && (
          <div>
            <div className="bg-red-500 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <FaTimes className="text-2xl text-white" />
            </div>
            <h2 className="text-2xl font-bold text-red-400 mb-2">
              Verification Failed
            </h2>
            <p className="text-white/70 mb-6">
              The verification link is invalid or has expired.
            </p>
            <div className="space-y-3">
              <button
                onClick={() => navigate("/")}
                className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
              >
                Back to Home
              </button>
              <button
                onClick={() => navigate("/login")}
                className="w-full py-3 bg-white/10 text-white rounded-lg font-semibold hover:bg-white/20 transition-all"
              >
                Go to Login
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
