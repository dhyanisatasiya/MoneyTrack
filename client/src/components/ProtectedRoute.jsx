
import React, { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { getCurrentUser } from "../services/api";

const ProtectedRoute = ({ allowedRoles }) => {
  const location = useLocation();

  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const verifyLogin = async () => {
      const token = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");

      if (!token || !storedUser) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("role");

        if (isMounted) {
          setAuthenticated(false);
          setChecking(false);
        }
        return;
      }

      try {
        // Verify token with backend
        const response = await getCurrentUser();

        if (!response.success || !response.user) {
          throw new Error("Invalid login session");
        }

        const currentUser = response.user;

        // Update user data from server
        localStorage.setItem("user", JSON.stringify(currentUser));
        localStorage.setItem("role", currentUser.role);

        if (isMounted) {
          setUser(currentUser);
          setAuthenticated(true);
        }
      } catch (error) {
        console.error("AUTH VERIFICATION ERROR:", error);

        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("role");

        if (isMounted) {
          setAuthenticated(false);
        }
      } finally {
        if (isMounted) {
          setChecking(false);
        }
      }
    };

    verifyLogin();

    return () => {
      isMounted = false;
    };
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#071426] text-white">
        Checking login...
      </div>
    );
  }

  if (!authenticated || !user) {
    return (
      <Navigate to="/" replace />
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === "admin") {
      return <Navigate to="/admin/dashboard" replace />;
    }

    if (user.role === "user") {
      return <Navigate to="/dashboard" replace />;
    }

    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
