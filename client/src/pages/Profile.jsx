// 📁 pages/Profile.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-hot-toast";
import ProfileTab from "../components/Profile/ProfileTab";
import SessionsTab from "../components/Profile/SessionsTab";
import SecurityTab from "../components/Profile/SecurityTab";
import VerifyEmailDialog from "../components/Profile/VerifyEmailDialog";
import ChangeEmailDialog from "../components/Profile/ChangeEmailDialog";
import AvatarCropModal from "../components/Profile/AvatarCropModal"; // ✅ Import modal
import { FaUser, FaDesktop, FaShieldAlt } from "react-icons/fa";

export default function Profile() {
  const { user, updateUser, setUser } = useAuth();
  const [activeTab, setActiveTab] = useState("profile");
  const [showVerifyPopup, setShowVerifyPopup] = useState(false);
  const [showChangeEmailDialog, setShowChangeEmailDialog] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false); // ✅ Avatar modal state
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      toast.error("Please login to view profile");
      navigate("/login");
    }
  }, [user, navigate]);

  // Refresh user data after successful verification
  const handleVerifySuccess = async () => {
    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL}/auth/me`, {
        credentials: "include",
      });

      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        toast.success("Profile updated with verification status");
      } else {
        console.error("Failed to refresh user data");
      }
    } catch (error) {
      console.error("Error refreshing user data:", error);
    }
  };

  // ✅ Handle avatar update
  const handleAvatarSave = (newAvatarUrl) => {
    updateUser({
      ...user,
      avatarUrl: newAvatarUrl,
    });
  };

  if (!user) return null;

  return (
    <div className="min-h-screen pt-20">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-blue-400 to-purple-400 mb-4">
            Account Settings
          </h1>
          <div className="w-24 h-1 bg-gradient-to-r from-purple-400 to-blue-400 mx-auto rounded-full"></div>
        </div>

        <div className="flex flex-col xl:flex-row gap-6 xl:gap-8">
          {/* Sidebar */}
          <div className="xl:w-72 flex-shrink-0">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 shadow-xl sticky top-24">
              <nav className="space-y-2">
                <button
                  onClick={() => setActiveTab("profile")}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                    activeTab === "profile"
                      ? "bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg shadow-purple-500/30 transform scale-105"
                      : "text-white/70 hover:bg-white/10 hover:text-white hover:scale-105"
                  }`}
                >
                  <FaUser className="text-lg" />
                  <span className="font-semibold">Profile</span>
                </button>
                <button
                  onClick={() => setActiveTab("sessions")}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                    activeTab === "sessions"
                      ? "bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg shadow-purple-500/30 transform scale-105"
                      : "text-white/70 hover:bg-white/10 hover:text-white hover:scale-105"
                  }`}
                >
                  <FaDesktop className="text-lg" />
                  <span className="font-semibold">Sessions</span>
                </button>
                <button
                  onClick={() => setActiveTab("security")}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                    activeTab === "security"
                      ? "bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg shadow-purple-500/30 transform scale-105"
                      : "text-white/70 hover:bg-white/10 hover:text-white hover:scale-105"
                  }`}
                >
                  <FaShieldAlt className="text-lg" />
                  <span className="font-semibold">Security</span>
                </button>
              </nav>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-xl overflow-hidden">
              {activeTab === "profile" && (
                <ProfileTab
                  user={user}
                  updateUser={updateUser}
                  onShowVerifyPopup={() => setShowVerifyPopup(true)}
                  onShowChangeEmailDialog={() => setShowChangeEmailDialog(true)}
                  onShowAvatarModal={() => setShowAvatarModal(true)} // ✅ Pass modal handler
                />
              )}
              {activeTab === "sessions" && (
                <SessionsTab
                  user={user}
                  setUser={setUser}
                  navigate={navigate}
                />
              )}
              {activeTab === "security" && <SecurityTab />}
            </div>
          </div>
        </div>
      </div>

      {/* Verify Email Dialog */}
      {showVerifyPopup && (
        <VerifyEmailDialog
          email={user.email}
          onClose={() => setShowVerifyPopup(false)}
          onVerifySuccess={handleVerifySuccess}
        />
      )}

      {/* Change Email Dialog */}
      {showChangeEmailDialog && (
        <ChangeEmailDialog
          user={user}
          onClose={() => setShowChangeEmailDialog(false)}
          onEmailChanged={(updatedUser) => {
            updateUser(updatedUser);
            setShowChangeEmailDialog(false);
          }}
        />
      )}

      {/* ✅ Avatar Crop Modal - Moved to page level */}
      <AvatarCropModal
        isOpen={showAvatarModal}
        onClose={() => setShowAvatarModal(false)}
        onSave={handleAvatarSave}
      />
    </div>
  );
}
