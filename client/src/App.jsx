
import { Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Income from "./pages/Income";
import Expense from "./pages/Expense";
import Savings from "./pages/Savings";
import Budget from "./pages/Budget";
import Reports from "./pages/Reports";
import Profile from "./pages/Profile";

function App() {
  const location = useLocation();

  const authPages = ["/login", "/register"];
  const isAuthPage = authPages.includes(location.pathname);

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#061326]">

      {/* NAVBAR */}
      {!isAuthPage && <Navbar />}

      {/* MAIN CONTENT */}
      <main className="w-full flex-1">

        <Routes>

          {/* PUBLIC ROUTES */}
          <Route path="/" element={<Landing />} />

          <Route path="/login" element={<Login />} />

          <Route path="/register" element={<Register />} />

          {/* CLIENT PROTECTED ROUTES */}
          <Route element={<ProtectedRoute allowedRoles={["user"]} />}>

            <Route
              path="/dashboard"
              element={<Dashboard />}
            />

            <Route
              path="/income"
              element={<Income />}
            />

            <Route
              path="/expense"
              element={<Expense />}
            />

            <Route
              path="/savings"
              element={<Savings />}
            />

            <Route
              path="/budget"
              element={<Budget />}
            />

            <Route
              path="/reports"
              element={<Reports />}
            />

            <Route
              path="/profile"
              element={<Profile />}
            />

          </Route>

          {/* ADMIN PROTECTED ROUTES */}
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>

            <Route
              path="/admin/dashboard"
              element={
                <div className="min-h-screen bg-[#071426] text-white flex items-center justify-center">
                  <div className="text-center">
                    <h1 className="text-3xl font-bold text-blue-400">
                      Admin Dashboard
                    </h1>

                    <p className="text-gray-400 mt-3">
                      Welcome to MoneyTrack Admin Panel.
                    </p>
                  </div>
                </div>
              }
            />

          </Route>

        </Routes>

      </main>

      {/* FOOTER */}
      {!isAuthPage && <Footer />}

    </div>
  );
}

export default App;
