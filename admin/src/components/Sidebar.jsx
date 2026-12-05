
import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";

import {
  Wallet,
  LayoutDashboard,
  Users,
  ArrowLeftRight,
  Tags,
  Settings,
  ShieldCheck,
  LogOut,
  ChevronRight,
  X,
} from "lucide-react";

const API_URL = (
  import.meta.env.VITE_API_URL ||
  "https://moneytrack-1jqk.onrender.com/api"
).replace(/\/$/, "");

const CLIENT_LOGIN_URL =
  "https://moneytrack-client.vercel.app/login";

const Sidebar = ({ isOpen, onClose }) => {

  const [admin, setAdmin] = useState({
    name: "Admin User",
    role: "Super Administrator",
  });

  // GET LOGGED-IN ADMIN DETAILS
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");

      if (storedUser) {
        const user = JSON.parse(storedUser);

        setAdmin({
          name: user.name || user.fullName || "Admin User",
          role:
            user.role === "admin"
              ? "Super Administrator"
              : user.role || "Administrator",
        });
      }
    } catch (error) {
      console.error("Admin details error:", error);
    }
  }, []);

  // SIDEBAR MENU - ENGLISH ONLY
  const menuItems = [
    {
      title: "MAIN MENU",
      items: [
        { name: "Dashboard", path: "/", icon: LayoutDashboard },
        { name: "Manage Users", path: "/users", icon: Users },
        { name: "Transactions", path: "/transactions", icon: ArrowLeftRight },
        { name: "Categories", path: "/categories", icon: Tags },
      ],
    },
    {
      title: "PREFERENCES",
      items: [
        { name: "Settings", path: "/settings", icon: Settings },
      ],
    },
  ];

  // LOGOUT FUNCTION
  const handleLogout = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-App-Role": "admin",
          ...(token && {
            Authorization: `Bearer ${token}`,
          }),
        },
      });

      if (!response.ok) {
        console.error("Backend Logout Failed:", response.status);
      }
    } catch (error) {
      console.error("Logout Error:", error);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("role");

      sessionStorage.clear();

      window.location.replace(CLIENT_LOGIN_URL);
    }
  };

  return (
    <>
      {/* MOBILE OVERLAY */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`
          fixed top-0 left-0 z-50
          w-[270px] h-screen
          bg-[#061326]
          border-r border-white/10
          flex flex-col
          transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >

        {/* LOGO */}
        <div className="h-20 px-6 flex items-center justify-between border-b border-white/10 shrink-0">

          <div className="flex items-center gap-3">

            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-400 to-blue-700 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Wallet size={23} className="text-white" />
            </div>

            <div>
              <h1 className="text-xl font-bold text-white tracking-wide">
                Money<span className="text-blue-400">Track</span>
              </h1>

              <p className="text-[10px] text-gray-500 tracking-[2px] uppercase mt-0.5">
                Admin Panel
              </p>
            </div>

          </div>

          <button
            onClick={onClose}
            className="lg:hidden text-gray-400 hover:text-white"
          >
            <X size={21} />
          </button>

        </div>

        {/* ADMIN PROFILE */}
        <div className="p-5 shrink-0">

          <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#0c203b] border border-white/10 hover:border-blue-400/30 transition duration-300">

            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white font-bold text-lg">
              {admin.name.charAt(0).toUpperCase()}
            </div>

            <div className="flex-1 min-w-0">

              <h3 className="text-sm font-semibold text-white truncate">
                Welcome, {admin.name}!
              </h3>

              <p className="text-xs text-gray-400 mt-1">
                {admin.role}
              </p>

            </div>

            <ShieldCheck size={18} className="text-blue-400 shrink-0" />

          </div>

        </div>

        {/* NAVIGATION */}
        <nav className="flex-1 overflow-y-auto px-4 pb-5 custom-sidebar-scrollbar">

          {menuItems.map((section, index) => (

            <div key={index} className="mb-7">

              <p className="text-[10px] font-bold tracking-[2px] text-gray-500 px-3 mb-3">
                {section.title}
              </p>

              <div className="space-y-2">

                {section.items.map((item) => {

                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.name}
                      to={item.path}
                      end={item.path === "/"}
                      onClick={onClose}
                      className={({ isActive }) => `
                        group relative flex items-center gap-3
                        px-4 py-3.5 rounded-xl
                        text-sm font-medium
                        transition-all duration-300
                        ${
                          isActive
                            ? "bg-gradient-to-r from-blue-500 to-blue-700 text-white shadow-lg shadow-blue-900/30"
                            : "text-gray-400 hover:text-white hover:bg-[#0c203b]"
                        }
                      `}
                    >

                      <Icon
                        size={19}
                        className="shrink-0 transition-transform duration-300 group-hover:scale-110"
                      />

                      <span className="flex-1">
                        {item.name}
                      </span>

                      <ChevronRight
                        size={15}
                        className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300"
                      />

                    </NavLink>
                  );

                })}

              </div>

            </div>

          ))}

        </nav>

        {/* BOTTOM SECTION */}
        <div className="p-4 border-t border-white/10 shrink-0">

          <div className="bg-gradient-to-br from-[#0c203b] to-[#102b4b] border border-blue-400/10 rounded-2xl p-4 mb-4">

            <div className="flex items-center gap-2 mb-2">

              <ShieldCheck size={17} className="text-blue-400" />

              <span className="text-xs font-semibold text-white">
                Secure Admin Access
              </span>

            </div>

            <p className="text-[11px] leading-5 text-gray-400">
              Manage your MoneyTrack platform from one place.
            </p>

          </div>

          {/* LOGOUT BUTTON */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition duration-300"
          >

            <LogOut size={19} />

            <span className="text-sm font-medium">
              Logout
            </span>

          </button>

          <p className="text-center text-[10px] text-gray-600 mt-4">
            MoneyTrack Admin © 2026
          </p>

        </div>

      </aside>
    </>
  );
};

export default Sidebar;
