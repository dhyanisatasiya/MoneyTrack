
import React, { useEffect, useState } from "react";
import { getCurrentUser } from "../services/api";

const CLIENT_LOGIN_URL =
  "https://moneytrack-client.vercel.app/login";

const ProtectedRoute = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAdmin = async () => {
      try {
        const response = await getCurrentUser();

        const currentUser = response?.user;

        if (
          currentUser &&
          String(currentUser.role).toLowerCase() === "admin"
        ) {
          setUser(currentUser);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Admin Auth Error:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAdmin();
  }, []);

  useEffect(() => {
    if (!loading && !user) {
      window.location.replace(CLIENT_LOGIN_URL);
    }
  }, [loading, user]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#071426] text-white">
        Checking Admin Authentication...
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
