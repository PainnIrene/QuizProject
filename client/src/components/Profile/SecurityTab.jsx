// 📁 components/SecurityTab.jsx
import {
  FaLock,
  FaShieldAlt,
  FaKey,
  FaUserShield,
  FaBell,
  FaCog,
} from "react-icons/fa";

export default function SecurityTab() {
  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-gradient-to-r from-purple-500 to-blue-500 rounded-full p-3 shadow-lg">
            <FaLock className="text-2xl text-white" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">
              Security Settings
            </h3>
            <p className="text-white/60 text-sm">
              Manage your account security and privacy settings
            </p>
          </div>
        </div>
      </div>

      {/* Coming Soon Message */}
      <div className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 rounded-2xl p-8 border border-purple-500/20 text-center">
        <div className="bg-white/10 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
          <FaCog className="text-3xl text-purple-400 animate-spin" />
        </div>
        <h4 className="text-xl font-bold text-white mb-3">Coming Soon</h4>
        <p className="text-white/70 mb-6 max-w-md mx-auto">
          We're working hard to bring you advanced security features. Stay tuned
          for updates!
        </p>

        {/* Feature Preview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
          <div className="bg-white/5 rounded-xl p-4 border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <FaKey className="text-purple-400 text-lg" />
              <h5 className="text-white font-semibold">Password Management</h5>
            </div>
            <p className="text-white/60 text-sm">
              Change password, enable 2FA, and manage recovery options
            </p>
          </div>

          <div className="bg-white/5 rounded-xl p-4 border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <FaUserShield className="text-blue-400 text-lg" />
              <h5 className="text-white font-semibold">Privacy Controls</h5>
            </div>
            <p className="text-white/60 text-sm">
              Control data sharing, visibility settings, and account privacy
            </p>
          </div>

          <div className="bg-white/5 rounded-xl p-4 border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <FaBell className="text-green-400 text-lg" />
              <h5 className="text-white font-semibold">Security Alerts</h5>
            </div>
            <p className="text-white/60 text-sm">
              Get notified about suspicious activities and login attempts
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
