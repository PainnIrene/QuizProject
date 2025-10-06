// 📁 components/ChangeEmailDialog.jsx
import { useState } from "react";
import {
  FaTimes,
  FaEnvelope,
  FaShieldAlt,
  FaCheckCircle,
  FaExclamationTriangle,
} from "react-icons/fa";
import { toast } from "react-hot-toast";

export default function ChangeEmailDialog({ user, onClose, onEmailChanged }) {
  const [currentEmail, setCurrentEmail] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState("form"); // form, confirmation, success

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!currentEmail.trim() || !newEmail.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    if (currentEmail === newEmail) {
      toast.error("New email must be different from current email");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(
        `${process.env.REACT_APP_API_URL}/user/email-changes`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ currentEmail, newEmail }),
        }
      );

      const data = await res.json();
      if (res.ok) {
        if (data.requiresConfirmation) {
          setStep("confirmation");
          toast.success(
            "Confirmation email sent to your current email address"
          );
        } else {
          setStep("success");
          if (onEmailChanged) {
            onEmailChanged(data.user);
          }
          toast.success("Email changed successfully");
        }
      } else {
        toast.error(data.message || "Failed to request email change");
      }
    } catch (err) {
      console.error("Change email error:", err);
      toast.error("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderForm = () => (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-white/80 font-semibold mb-3">
          Current Email
        </label>
        <input
          type="email"
          value={currentEmail}
          onChange={(e) => setCurrentEmail(e.target.value)}
          placeholder="Enter your current email"
          className="w-full bg-white/10 text-white px-5 py-4 rounded-xl border border-white/20 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 outline-none transition-all text-lg shadow-inner"
          required
        />
      </div>

      <div>
        <label className="block text-white/80 font-semibold mb-3">
          New Email
        </label>
        <input
          type="email"
          value={newEmail}
          onChange={(e) => setNewEmail(e.target.value)}
          placeholder="Enter your new email"
          className="w-full bg-white/10 text-white px-5 py-4 rounded-xl border border-white/20 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 outline-none transition-all text-lg shadow-inner"
          required
        />
      </div>

      <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <FaExclamationTriangle className="text-yellow-400 text-lg mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-yellow-400 font-semibold mb-1">
              Important Notice
            </p>
            <p className="text-white/70 text-sm">
              {user.isEmailVerified
                ? "A confirmation email will be sent to your current email address to verify this change."
                : "Since your current email is not verified, the change will be applied immediately."}
            </p>
          </div>
        </div>
      </div>

      <div className="flex gap-4 pt-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className={`flex-1 py-4 rounded-xl font-bold text-lg shadow-lg transition-all transform hover:scale-105 flex items-center justify-center gap-2 ${
            isSubmitting
              ? "bg-gray-500 text-gray-300 cursor-not-allowed"
              : "bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:shadow-xl"
          }`}
        >
          <FaCheckCircle /> {isSubmitting ? "Processing..." : "Request Change"}
        </button>
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="px-6 py-4 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all transform hover:scale-105 disabled:opacity-50"
        >
          <FaTimes />
        </button>
      </div>
    </form>
  );

  const handleVerifyCode = async () => {
    if (!verificationCode.trim()) {
      toast.error("Please enter the verification code");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(
        `${process.env.REACT_APP_API_URL}/user/email-changes/verify`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: currentEmail,
            newEmail,
            code: verificationCode,
          }),
        }
      );

      const data = await res.json();
      if (res.ok) {
        setStep("success");
        if (onEmailChanged) {
          onEmailChanged(data.user);
        }
        toast.success("Email changed successfully");
      } else {
        toast.error(data.message || "Invalid verification code");
      }
    } catch (err) {
      console.error("Verify code error:", err);
      toast.error("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderConfirmation = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl p-6 border border-green-500/30">
        <div className="flex items-center gap-3 text-green-400 font-semibold justify-center mb-3">
          <FaCheckCircle className="text-xl" /> Confirmation Email Sent
        </div>
        <p className="text-white/70 text-sm text-center">
          We've sent a confirmation email to{" "}
          <strong className="text-white">{currentEmail}</strong>
        </p>
        <p className="text-white/70 text-sm mt-2 text-center">
          Please check your email and click the confirmation link or enter the
          verification code below to complete the email change.
        </p>
      </div>

      <div className="bg-white/5 rounded-xl p-4 border border-white/10">
        <p className="text-white/60 text-sm mb-2">Email Change Details:</p>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-white/70">From:</span>
            <span className="text-white font-semibold">{currentEmail}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/70">To:</span>
            <span className="text-white font-semibold">{newEmail}</span>
          </div>
        </div>
      </div>

      {/* Verification Code Input */}
      <div>
        <label className="block text-white/80 font-semibold mb-3">
          Verification Code
        </label>
        <input
          type="text"
          placeholder="Enter 6-digit code"
          value={verificationCode}
          onChange={(e) => setVerificationCode(e.target.value)}
          className="w-full bg-white/10 text-white px-5 py-4 rounded-xl border border-white/20 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 outline-none transition-all text-lg shadow-inner text-center font-mono tracking-widest"
          maxLength={8}
        />
      </div>

      <div className="flex gap-4">
        <button
          onClick={handleVerifyCode}
          disabled={!verificationCode.trim() || isSubmitting}
          className={`flex-1 py-4 rounded-xl font-bold text-lg shadow-lg transition-all transform hover:scale-105 flex items-center justify-center gap-2 ${
            verificationCode.trim() && !isSubmitting
              ? "bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:shadow-xl"
              : "bg-gray-500 text-gray-300 cursor-not-allowed"
          }`}
        >
          <FaCheckCircle /> {isSubmitting ? "Verifying..." : "Verify Code"}
        </button>
        <button
          onClick={onClose}
          disabled={isSubmitting}
          className="px-6 py-4 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all transform hover:scale-105 disabled:opacity-50"
        >
          <FaTimes />
        </button>
      </div>
    </div>
  );

  const renderSuccess = () => (
    <div className="text-center space-y-6">
      <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl p-6 border border-green-500/30">
        <div className="flex items-center gap-3 text-green-400 font-semibold justify-center mb-3">
          <FaCheckCircle className="text-xl" /> Email Changed Successfully
        </div>
        <p className="text-white/70 text-sm">
          Your email has been changed to{" "}
          <strong className="text-white">{newEmail}</strong>
        </p>
        <p className="text-white/70 text-sm mt-2">
          You'll need to verify your new email address to access all features.
        </p>
      </div>

      <button
        onClick={onClose}
        className="px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-xl font-semibold hover:shadow-xl transition-all"
      >
        Close
      </button>
    </div>
  );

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
            Change Email Address
          </h3>
          <p className="text-white/70 text-sm">
            {step === "form" && "Enter your current and new email addresses"}
            {step === "confirmation" && "Check your email for confirmation"}
            {step === "success" && "Email change completed"}
          </p>
        </div>

        {/* Content */}
        {step === "form" && renderForm()}
        {step === "confirmation" && renderConfirmation()}
        {step === "success" && renderSuccess()}
      </div>
    </div>
  );
}
