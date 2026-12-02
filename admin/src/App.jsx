
import React, { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import { Menu } from "lucide-react";

import Sidebar from "./components/Sidebar";
import ProtectedRoute from "./components/ProtectedRoute";

import Dashboard from "./pages/Dashboard";
import ManageUsers from "./pages/ManageUsers";
import Transactions from "./pages/Transactions";
import Categories from "./pages/Categories";
import Settings from "./pages/Settings";

const App = () => {
  // Mobile Sidebar State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Open Sidebar
  const openSidebar = () => {
    setIsSidebarOpen(true);
  };

  // Close Sidebar
  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <Routes>
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <div className="min-h-screen bg-[#071426]">

              {/* SIDEBAR */}
              <Sidebar
                isOpen={isSidebarOpen}
                onClose={closeSidebar}
              />

              {/* MAIN CONTENT */}
              <main className="lg:ml-[270px] min-h-screen p-4 sm:p-6">

                {/* MOBILE HEADER */}
                <div className="lg:hidden flex items-center justify-between mb-6 bg-[#0c203b] border border-white/10 rounded-xl px-4 py-3">

                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-400 to-blue-700 flex items-center justify-center">
                      <span className="text-white font-bold">M</span>
                    </div>

                    <h2 className="text-lg font-bold text-white">
                      Money<span className="text-blue-400">Track</span>
                    </h2>
                  </div>

                  {/* HAMBURGER BUTTON */}
                  <button
                    onClick={openSidebar}
                    className="w-10 h-10 flex items-center justify-center rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition"
                    aria-label="Open Sidebar"
                  >
                    <Menu size={25} />
                  </button>

                </div>

                {/* PAGE ROUTES */}
                <Routes>
                  <Route
                    path="/dashboard"
                    element={<Dashboard />}
                  />

                  <Route
                    path="/users"
                    element={<ManageUsers />}
                  />

                  <Route
                    path="/transactions"
                    element={<Transactions />}
                  />

                  <Route
                    path="/categories"
                    element={<Categories />}
                  />

                  <Route
                    path="/settings"
                    element={<Settings />}
                  />

                  <Route
                    path="/"
                    element={
                      <Navigate
                        to="/dashboard"
                        replace
                      />
                    }
                  />

                  <Route
                    path="*"
                    element={
                      <Navigate
                        to="/dashboard"
                        replace
                      />
                    }
                  />
                </Routes>

              </main>
            </div>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
};

export default App;
