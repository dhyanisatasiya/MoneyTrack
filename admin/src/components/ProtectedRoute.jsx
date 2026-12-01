
import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { getCurrentUser } from "../services/api";

// Actual deployed Client URL
const CLIENT_URL = "https://moneytrack-client.vercel.app";

const ProtectedRoute = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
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
        console.error("Admin Authentication Error:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#071426]">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-gray-400 mt-4">Checking Authentication...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    window.location.replace(`${CLIENT_URL}/login`);
    return null;
  }

  return children;
};

export default ProtectedRoute;
