// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [retryCount, setRetryCount] = useState(0);
  const [lastAuthCheck, setLastAuthCheck] = useState(null);

  // Check auth status when component mounts
  useEffect(() => {
    checkAuth();
  }, []);

  // Auto retry on visibility change or focus
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (
        !document.hidden &&
        !loading &&
        !user &&
        Date.now() - lastAuthCheck > 5000
      ) {
        console.log("🔄 Retrying auth check on visibility change");
        checkAuth();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleVisibilityChange);
    };
  }, [loading, user, lastAuthCheck]);

  const checkAuth = async () => {
    setLastAuthCheck(Date.now());

    try {
      const response = await fetch(process.env.REACT_APP_API_URL + "/auth/me", {
        credentials: "include", // Important for sending cookies
      });

      if (response.ok) {
        const data = await response.json();
        console.log("✅ Auth check successful:", data.user);
        setUser(data.user);
        setRetryCount(0); // Reset retry count on success
      } else {
        console.log(
          "❌ Auth check failed:",
          response.status,
          response.statusText
        );
        setUser(null);

        // Retry on certain status codes
        if (response.status >= 500 && retryCount < 3) {
          console.log(
            `🔄 Retrying auth check (${retryCount + 1}/3) due to server error`
          );
          setRetryCount((prev) => prev + 1);
          setTimeout(() => checkAuth(), 1000 * (retryCount + 1)); // Exponential backoff
          return; // Don't set loading false yet
        }
      }
    } catch (error) {
      console.error("Auth check network error:", error);
      setUser(null);

      // Retry on network errors
      if (retryCount < 3) {
        console.log(
          `🔄 Retrying auth check (${retryCount + 1}/3) due to network error`
        );
        setRetryCount((prev) => prev + 1);
        setTimeout(() => checkAuth(), 1000 * (retryCount + 1)); // Exponential backoff
        return; // Don't set loading false yet
      }
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await fetch(
        process.env.REACT_APP_API_URL + "/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      setUser(data.user);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    try {
      await fetch(process.env.REACT_APP_API_URL + "/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      setUser(null);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const updateUser = (newUserData) => {
    setUser(newUserData);
  };

  const value = {
    user,
    login,
    logout,
    loading,
    setUser,
    updateUser,
    checkAuth,
  };

  // Show loading spinner while checking auth status
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
