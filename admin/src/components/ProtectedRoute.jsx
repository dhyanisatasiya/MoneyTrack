
import React, { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { getCurrentUser } from "../services/api";

// Replace with your actual deployed Client URL
const CLIENT_URL = "https://YOUR-CLIENT-URL.vercel.app";

const ProtectedRoute = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyAdmin = async () => {
      try {
        const response = await getCurrentUser();

        const currentUser =
          response?.user ||
          response?.data?.user ||
          response?.data ||
          response;

        if (
          currentUser &&
          String(currentUser.role).toLowerCase() === "admin"
        ) {
          setUser(currentUser);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Admin Verification Error:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifyAdmin();
  }, []);

  useEffect(() => {
    if (!loading && !user) {
      window.location.replace(`${CLIENT_URL}/login`);
    }
  }, [loading, user]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#071426] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>

          <p className="text-white">
            Verifying Admin Access...
          </p>
        </div>
      </div>
    );
  }

  return children || <Outlet />;
};

export default ProtectedRoute;
