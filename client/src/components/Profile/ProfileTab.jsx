// 📁 components/ProfileTab.jsx
import { useState } from "react";
import {
  FaEdit,
  FaSave,
  FaTimes,
  FaPaperPlane,
  FaCrown,
  FaStar,
  FaEnvelope,
  FaCamera,
} from "react-icons/fa";
import { toast } from "react-hot-toast";
import defaultAvt from "../../assets/images/defaultAvt.png";

export default function ProfileTab({
  user,
  updateUser,
  onShowVerifyPopup,
  onShowChangeEmailDialog,
  onShowAvatarModal, // ✅ Receive handler from parent
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    username: user?.username || "",
    email: user?.email || "",
  });
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdateProfile = async () => {
    // Validate before sending
    if (!editForm.username.trim() || !editForm.email.trim()) {
      toast.error("Username and email are required");
      return;
    }

    if (editForm.username === user.username && editForm.email === user.email) {
      toast.error("No changes detected");
      return;
    }

    setIsUpdating(true);
    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL}/user/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(editForm),
      });

      const data = await res.json();
      if (res.ok) {
        updateUser(data.user);
        setIsEditing(false);
        toast.success("Profile updated successfully");
      } else {
        const errorMessage = data.message || "Failed to update profile";
        toast.error(errorMessage);
      }
    } catch (err) {
      console.error("Update profile error:", err);
      toast.error("Network error. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  // Format date safely
  const formatDate = (dateString) => {
    if (!dateString) return "Recently";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "Recently";
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch (error) {
      return "Recently";
    }
  };

  return (
    <div className="p-6 md:p-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-8 mb-8">
        <div className="relative group">
          <div className="relative">
            <img
              src={user?.avatarUrl || defaultAvt}
              className="w-28 h-28 md:w-32 md:h-32 rounded-full object-cover border-4 border-white/30 group-hover:scale-105 transition-transform duration-300 shadow-2xl bg-white/20"
              alt="avatar"
            />

            {/* ✅ Camera overlay on hover */}
            <div
              className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer"
              onClick={onShowAvatarModal} // ✅ Use prop handler
            >
              <FaCamera className="text-white text-xl" />
            </div>
          </div>
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500/20 to-blue-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </div>

        <div className="text-center md:text-left flex-1">
          <h2 className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400 mb-2 flex items-center justify-center md:justify-start gap-3">
            {user?.username}
          </h2>
          <p className="text-white/80 text-lg flex items-center justify-center md:justify-start gap-2 mb-3">
            {user?.email}
            {user.isEmailVerified ? (
              <span className="px-3 py-1 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs font-semibold shadow-lg flex items-center gap-1">
                <FaStar className="text-xs" /> Verified
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-xs font-semibold shadow-lg">
                Not Verified
              </span>
            )}
          </p>

          {/* ✅ Change Avatar Button */}
          <div className="mt-4">
            <button
              onClick={onShowAvatarModal} // ✅ Use prop handler
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-medium hover:from-blue-600 hover:to-purple-600 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <FaCamera size={16} />
              <span>{user?.avatarUrl ? "Change Avatar" : "Add Avatar"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
        {isEditing ? (
          <div className="space-y-6">
            <div>
              <label className="block text-white/80 font-semibold mb-2">
                Username
              </label>
              <input
                type="text"
                className="w-full bg-white/10 text-white px-5 py-3 rounded-xl border border-white/20 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 outline-none transition-all text-lg shadow-inner"
                value={editForm.username}
                onChange={(e) =>
                  setEditForm({ ...editForm, username: e.target.value })
                }
                placeholder="Enter username (3-20 chars, a-z, 0-9, _)"
                maxLength={20}
              />
              <p className="text-white/50 text-sm mt-1">
                3-20 characters, letters, numbers, and underscore only
              </p>
            </div>
            <div>
              <label className="block text-white/80 font-semibold mb-2">
                Email
              </label>
              <input
                type="email"
                className="w-full bg-white/10 text-white px-5 py-3 rounded-xl border border-white/20 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 outline-none transition-all text-lg shadow-inner"
                value={editForm.email}
                onChange={(e) =>
                  setEditForm({ ...editForm, email: e.target.value })
                }
                placeholder="Enter valid email address"
              />
              {editForm.email !== user.email && (
                <p className="text-yellow-400 text-sm mt-1">
                  ⚠️ Changing email will require re-verification
                </p>
              )}
            </div>
            <div className="flex gap-4 pt-4">
              <button
                onClick={handleUpdateProfile}
                disabled={isUpdating}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all transform hover:scale-105 ${
                  isUpdating
                    ? "bg-gray-500 text-gray-300 cursor-not-allowed"
                    : "bg-gradient-to-r from-green-500 to-emerald-500 text-white"
                }`}
              >
                <FaSave /> {isUpdating ? "Updating..." : "Save Changes"}
              </button>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setEditForm({ username: user.username, email: user.email });
                }}
                disabled={isUpdating}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all transform hover:scale-105 disabled:opacity-50"
              >
                <FaTimes /> Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                <label className="block text-white/60 text-sm font-medium mb-1">
                  Username
                </label>
                <p className="text-white font-semibold text-lg break-all">
                  {user.username}
                </p>
              </div>
              <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                <label className="block text-white/60 text-sm font-medium mb-1">
                  Email
                </label>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <p className="text-white font-semibold text-lg break-all">
                    {user.email}
                  </p>
                  <div className="flex gap-2">
                    {!user.isEmailVerified && (
                      <button
                        onClick={onShowVerifyPopup}
                        className="flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-full text-sm font-semibold shadow-lg hover:shadow-xl transition-all transform hover:scale-105 whitespace-nowrap"
                      >
                        <FaPaperPlane /> Verify
                      </button>
                    )}
                    <button
                      onClick={onShowChangeEmailDialog}
                      className="flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-full text-sm font-semibold shadow-lg hover:shadow-xl transition-all transform hover:scale-105 whitespace-nowrap"
                    >
                      <FaEnvelope /> Change
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4">
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
              >
                <FaEdit /> Edit Profile
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
