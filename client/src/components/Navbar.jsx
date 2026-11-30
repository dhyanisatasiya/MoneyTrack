
import React, { useState, useEffect } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { Wallet, Menu, X, LogOut } from "lucide-react";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("token")
  );

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });

  // =====================================
  // CHECK LOGIN STATUS
  // =====================================

  useEffect(() => {
    const checkLogin = () => {
      setIsLoggedIn(!!localStorage.getItem("token"));

      try {
        setUser(JSON.parse(localStorage.getItem("user") || "null"));
      } catch {
        setUser(null);
      }
    };

    window.addEventListener("storage", checkLogin);
    window.addEventListener("authChanged", checkLogin);

    checkLogin();

    return () => {
      window.removeEventListener("storage", checkLogin);
      window.removeEventListener("authChanged", checkLogin);
    };
  }, []);

  // =====================================
  // USER NAME
  // =====================================

  const displayName =
    user?.name ||
    user?.fullName ||
    user?.username ||
    user?.firstName ||
    "User";

  // =====================================
  // NAVIGATION MENUS
  // =====================================

  const menus = [
    { name: "Home", path: "/" },
    { name: "Dashboard", path: "/dashboard" },
    { name: "Income", path: "/income" },
    { name: "Expense", path: "/expense" },
    { name: "Savings", path: "/savings" },
    { name: "Budget", path: "/budget" },
    { name: "Reports", path: "/reports" },
    { name: "Profile", path: "/profile" },
  ];

  // =====================================
  // CLOSE MOBILE MENU
  // =====================================

  const closeMenu = () => {
    setIsOpen(false);
  };

  // =====================================
  // MENU CLICK
  // =====================================

  const handleMenuClick = (event, path) => {
    closeMenu();

    if (path !== "/" && !localStorage.getItem("token")) {
      event.preventDefault();

      navigate("/login", {
        state: {
          from: path,
        },
      });
    }
  };

  // =====================================
  // LOGOUT
  // =====================================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setIsLoggedIn(false);
    setUser(null);
    setIsOpen(false);

    window.dispatchEvent(new Event("authChanged"));

    navigate("/", { replace: true });
  };

  // =====================================
  // ACTIVE MENU STYLE
  // =====================================

  const linkStyle = ({ isActive }) =>
    `block text-sm font-semibold transition duration-200 ${
      isActive
        ? "text-blue-400"
        : "text-gray-300 hover:text-blue-400"
    }`;

  return (
    <nav className="w-full bg-[#071426] text-white border-b border-gray-800 relative z-50">

      <div className="max-w-[1450px] mx-auto px-5 md:px-8">

        {/* TOP NAVBAR */}

        <div className="min-h-20 flex items-center justify-between gap-4">

          {/* LOGO */}

          <Link
            to="/"
            onClick={closeMenu}
            className="flex items-center gap-2 shrink-0"
          >
            <div className="bg-blue-600 p-2 rounded-lg">
              <Wallet size={23} />
            </div>

            <h1 className="text-2xl font-bold">
              Money<span className="text-blue-500">Track</span>
            </h1>
          </Link>

          {/* DESKTOP MENU - ONLY AFTER LOGIN */}

          {isLoggedIn && (
            <div className="hidden lg:flex items-center gap-5 xl:gap-6">

              {menus.map((menu) => (
                <NavLink
                  key={menu.path}
                  to={menu.path}
                  end={menu.path === "/"}
                  onClick={(event) =>
                    handleMenuClick(event, menu.path)
                  }
                  className={linkStyle}
                >
                  {menu.name}
                </NavLink>
              ))}

            </div>
          )}

          {/* DESKTOP AUTH BUTTONS */}

          <div className="hidden lg:flex items-center gap-3 shrink-0">

            {!isLoggedIn ? (
              <>
                <Link
                  to="/login"
                  className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition"
                >
                  Register
                </Link>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 bg-[#10243d] border border-blue-500/20 px-3 py-2 rounded-lg">

                  <span className="text-blue-400 text-sm">
                    👋
                  </span>

                  <span className="text-sm text-gray-300">
                    Welcome,{" "}
                    <span className="text-white font-semibold">
                      {displayName}
                    </span>
                  </span>

                </div>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </>
            )}

          </div>

          {/* MOBILE MENU BUTTON */}

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden p-2 rounded-lg border border-gray-700 hover:bg-slate-800 transition"
            aria-label="Toggle navigation menu"
            aria-expanded={isOpen}
          >
            {isOpen ? <X size={26} /> : <Menu size={26} />}
          </button>

        </div>

        {/* MOBILE / TABLET MENU */}

        {isOpen && (
          <div className="lg:hidden border-t border-gray-800 py-6">

            <div className="flex flex-col items-center text-center gap-6">

              {/* MENUS ONLY AFTER LOGIN */}

              {isLoggedIn && menus.map((menu) => (
                <NavLink
                  key={menu.path}
                  to={menu.path}
                  end={menu.path === "/"}
                  onClick={(event) =>
                    handleMenuClick(event, menu.path)
                  }
                  className={linkStyle}
                >
                  {menu.name}
                </NavLink>
              ))}

              {/* MOBILE AUTH BUTTONS */}

              <div className="border-t border-gray-800 pt-6 w-full flex flex-col items-center gap-5">

                {!isLoggedIn ? (
                  <>
                    <Link
                      to="/login"
                      onClick={closeMenu}
                      className="bg-blue-600 hover:bg-blue-700 px-8 py-3 rounded-lg transition"
                    >
                      Login
                    </Link>

                    <Link
                      to="/register"
                      onClick={closeMenu}
                      className="bg-blue-600 hover:bg-blue-700 px-8 py-3 rounded-lg transition"
                    >
                      Register
                    </Link>
                  </>
                ) : (
                  <div className="flex flex-wrap justify-center items-center gap-3">

                    <div className="bg-[#10243d] border border-blue-500/20 px-3 py-3 rounded-lg">
                      <span className="text-sm text-gray-300">
                        👋 Welcome,{" "}
                        <span className="text-white font-semibold">
                          {displayName}
                        </span>
                      </span>
                    </div>

                    <button
                      onClick={handleLogout}
                      className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 px-6 py-3 rounded-lg transition"
                    >
                      <LogOut size={18} />
                      Logout
                    </button>

                  </div>
                )}

              </div>

            </div>
          </div>
        )}

      </div>
    </nav>
  );
};

export default Navbar;
