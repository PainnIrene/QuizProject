// 📁 components/SessionsTab.jsx
import { useEffect, useState } from "react";
import {
  FaDesktop,
  FaMobile,
  FaTablet,
  FaSignOutAlt,
  FaTrash,
  FaShieldAlt,
  FaClock,
  FaMapMarkerAlt,
} from "react-icons/fa";
import { toast } from "react-hot-toast";

export default function SessionsTab({ user, setUser, navigate }) {
  const [sessions, setSessions] = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    fetchSessions();
  }, [user]);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.REACT_APP_API_URL}/auth/sessions`,
        {
          credentials: "include",
        }
      );
      const data = await response.json();
      if (response.ok) {
        setSessions(data.sessions || []);
        setCurrentSessionId(data.currentSessionId);
      } else {
        toast.error("Failed to fetch sessions");
      }
    } catch (error) {
      toast.error("Error fetching sessions");
    } finally {
      setLoading(false);
    }
  };

  const logoutSession = async (sessionId) => {
    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      if (res.ok) {
        toast.success("Session logged out successfully");
        if (sessionId === currentSessionId) {
          setUser(null);
          navigate("/login");
        } else {
          fetchSessions();
        }
      } else {
        toast.error("Failed to logout session");
      }
    } catch (err) {
      toast.error("Error logging out session");
    }
  };

  const logoutAll = async () => {
    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ all: true }),
      });
      if (res.ok) {
        toast.success("All sessions logged out");
        setUser(null);
        navigate("/login");
      } else {
        toast.error("Failed to logout all sessions");
      }
    } catch (err) {
      toast.error("Error logging out all sessions");
    }
  };

  const getDeviceIcon = (ua = "") => {
    const agent = ua.toLowerCase();
    if (agent.includes("mobile")) return <FaMobile className="text-xl" />;
    if (agent.includes("tablet")) return <FaTablet className="text-xl" />;
    return <FaDesktop className="text-xl" />;
  };

  const getDeviceType = (ua = "") => {
    const agent = ua.toLowerCase();
    if (agent.includes("mobile")) return "Mobile";
    if (agent.includes("tablet")) return "Tablet";
    return "Desktop";
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-gradient-to-r from-purple-500 to-blue-500 rounded-full p-3 shadow-lg">
            <FaShieldAlt className="text-2xl text-white" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">
              Active Sessions
            </h3>
            <p className="text-white/60 text-sm">
              Manage your active login sessions across devices
            </p>
          </div>
        </div>

        <button
          onClick={logoutAll}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
        >
          <FaTrash /> Logout All Sessions
        </button>
      </div>

      {/* Sessions List */}
      <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="relative">
              <div className="w-12 h-12 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin"></div>
              <div
                className="absolute inset-0 w-12 h-12 border-4 border-transparent border-t-blue-500 rounded-full animate-spin"
                style={{ animationDelay: "0.5s" }}
              ></div>
            </div>
          </div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-white/5 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <FaShieldAlt className="text-2xl text-white/40" />
            </div>
            <p className="text-white/60 text-lg">No active sessions</p>
            <p className="text-white/40 text-sm mt-2">
              You're not logged in on any devices
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {sessions.map((s, i) => (
              <div
                key={s.id || i}
                className={`p-6 transition-all duration-300 hover:bg-white/5 ${
                  s.id === currentSessionId
                    ? "bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-l-4 border-green-500"
                    : "bg-transparent"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div
                      className={`p-3 rounded-xl ${
                        s.id === currentSessionId
                          ? "bg-gradient-to-r from-green-500 to-emerald-500"
                          : "bg-white/10"
                      }`}
                    >
                      <div className="text-white">
                        {getDeviceIcon(s.userAgent)}
                      </div>
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="text-white font-semibold text-lg">
                          {getDeviceType(s.userAgent)}
                        </h4>
                        {s.id === currentSessionId && (
                          <span className="px-3 py-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs rounded-full font-semibold shadow-lg">
                            Current Session
                          </span>
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-white/60 text-sm">
                          <FaMapMarkerAlt className="text-purple-400" />
                          <span>{s.ipAddress || "Unknown location"}</span>
                        </div>
                        <div className="flex items-center gap-2 text-white/50 text-sm">
                          <FaClock className="text-blue-400" />
                          <span>
                            Last active:{" "}
                            {new Date(
                              s.lastActive || s.createdAt
                            ).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => logoutSession(s.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition-all transform hover:scale-105 ${
                      s.id === currentSessionId
                        ? "bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg"
                        : "bg-white/10 text-white/80 hover:bg-white/20"
                    }`}
                  >
                    <FaSignOutAlt />
                    <span className="hidden sm:inline">
                      {s.id === currentSessionId ? "Logout This" : "Logout"}
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
