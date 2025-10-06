// src/pages/ChangeEmail.jsx
import { useEffect, useState, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  FaCheckCircle,
  FaTimes,
  FaShieldAlt,
  FaSpinner,
} from "react-icons/fa";

const ChangeEmail = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("verifying");
  const [email, setEmail] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const hasVerified = useRef(false); // ✅ Prevent double call

  useEffect(() => {
    const code = searchParams.get("code");
    const emailFromUrl = searchParams.get("email");
    const newEmailFromUrl = searchParams.get("newEmail");

    if (!code || !emailFromUrl || !newEmailFromUrl) {
      setStatus("invalid");
      toast.error("Invalid confirmation link");
      return;
    }

    // ✅ Prevent double API call
    if (hasVerified.current) return;
    hasVerified.current = true;

    const decodedEmail = decodeURIComponent(emailFromUrl);
    const decodedNewEmail = decodeURIComponent(newEmailFromUrl);
    
    setEmail(decodedEmail);
    setNewEmail(decodedNewEmail);
    
    confirmEmailChange(decodedEmail, decodedNewEmail, code);
  }, [searchParams]);

  const confirmEmailChange = async (email, newEmail, code) => {
    try {
      const res = await fetch(
        `${process.env.REACT_APP_API_URL}/user/email-changes/verify`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, newEmail, code }),
        }
      );

      const data = await res.json();
      if (res.ok) {
        setStatus("success");
        toast.success("Email changed successfully!");
        // ❌ Bỏ auto redirect
      } else {
        setStatus("error");
        toast.error(data.message || "Email change failed");
      }
    } catch (err) {
      setStatus("error");
      toast.error("Network error");
      console.error("Email change error:", err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center pt-20 px-4">
      <div className="bg-white/10 backdrop-blur-md p-8 rounded-xl w-full max-w-md text-center">
        
        {/* Header */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-purple-500 to-blue-500 rounded-full p-3 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <FaShieldAlt className="text-2xl text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">
            Email Change Confirmation
          </h2>
        </div>

        {/* VERIFYING STATE */}
        {status === "verifying" && (
          <div>
            <FaSpinner className="animate-spin text-4xl text-blue-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">
              Confirming Email Change...
            </h3>
            <p className="text-white/70">
              Please wait while we confirm your email change request.
            </p>
          </div>
        )}

        {/* SUCCESS STATE */}
        {status === "success" && (
          <div>
            <div className="bg-green-500 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <FaCheckCircle className="text-2xl text-white" />
            </div>
            <h3 className="text-2xl font-bold text-green-400 mb-2">
              Email Changed Successfully! ✅
            </h3>
            <div className="bg-blue-500/20 rounded-lg p-4 mb-6">
              <p className="text-white/80 text-sm mb-2">Email changed from:</p>
              <p className="text-white font-semibold text-sm break-all">{email}</p>
              <p className="text-white/80 text-sm mt-2 mb-2">To:</p>
              <p className="text-green-300 font-semibold text-sm break-all">{newEmail}</p>
            </div>
            <p className="text-white/70 mb-6 text-sm">
              Your email has been successfully updated. You may need to verify your new email address.
            </p>
            <div className="space-y-3">
              <button
                onClick={() => navigate("/profile")}
                className="w-full py-3 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
              >
                Go to Profile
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

        {/* ERROR STATE */}
        {status === "error" && (
          <div>
            <div className="bg-red-500 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <FaTimes className="text-2xl text-white" />
            </div>
            <h3 className="text-2xl font-bold text-red-400 mb-2">
              Email Change Failed
            </h3>
            <p className="text-white/70 mb-6">
              The confirmation link is invalid or has expired. Please request a new email change from your profile.
            </p>
            <div className="space-y-3">
              <button
                onClick={() => navigate("/profile")}
                className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
              >
                Go to Profile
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

        {/* INVALID STATE */}
        {status === "invalid" && (
          <div>
            <div className="bg-orange-500 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <FaTimes className="text-2xl text-white" />
            </div>
            <h3 className="text-2xl font-bold text-orange-400 mb-2">
              Invalid Link
            </h3>
            <p className="text-white/70 mb-6">
              This confirmation link is invalid or missing required parameters. Please check your email for the correct link.
            </p>
            <div className="space-y-3">
              <button
                onClick={() => navigate("/profile")}
                className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
              >
                Go to Profile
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

      </div>
    </div>
  );
};

export default ChangeEmail;
