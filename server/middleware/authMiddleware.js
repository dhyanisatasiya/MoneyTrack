
import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  try {
    let token;

    const appRole = String(
      req.headers["x-app-role"] || ""
    ).toLowerCase();

    // Select the correct cookie according to the app
    if (appRole === "admin") {
      token = req.cookies?.mt_admin_token;
    } else if (appRole === "client") {
      token = req.cookies?.mt_client_token;
    } else {
      token = req.cookies?.mt_token;
    }

    // Bearer token fallback
    if (
      !token &&
      req.headers.authorization?.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please login.",
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.status === "blocked") {
      return res.status(403).json({
        success: false,
        message: "Your account is blocked.",
      });
    }

    req.user = user;

    next();
  } catch (error) {
    console.error("AUTH ERROR:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};

// Admin Access
export const adminOnly = (req, res, next) => {
  if (String(req.user?.role).toLowerCase() !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access only.",
    });
  }

  next();
};

// Client Access
export const userOnly = (req, res, next) => {
  if (String(req.user?.role).toLowerCase() !== "user") {
    return res.status(403).json({
      success: false,
      message: "Client access only.",
    });
  }

  next();
};
