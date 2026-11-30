
import "dotenv/config";

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import connectDB from "./config/db.js";

// ==========================================
// IMPORT ROUTES
// ==========================================

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import savingRoutes from "./routes/savingRoutes.js";
import budgetRoutes from "./routes/budgetRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";

// ==========================================
// INITIALIZE EXPRESS APP
// ==========================================

const app = express();

// ==========================================
// ALLOWED CLIENT ORIGINS
// ==========================================

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
];

// ==========================================
// CORS CONFIGURATION
// ==========================================

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an origin
      // and requests from Client/Admin apps
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },

    credentials: true,

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-App-Role",
    ],
  })
);

// ==========================================
// BODY PARSER MIDDLEWARE
// ==========================================

app.use(express.json({ limit: "10mb" }));

app.use(
  express.urlencoded({
    extended: true,
  })
);

// ==========================================
// COOKIE PARSER
// Must run before API routes
// ==========================================

app.use(cookieParser());

// ==========================================
// HOME ROUTE
// ==========================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "MoneyTrack Server Running Successfully",
  });
});

// ==========================================
// AUTH ROUTES
// ==========================================

app.use("/api/auth", authRoutes);

// ==========================================
// USER ROUTES
// ==========================================

app.use("/api/users", userRoutes);

// ==========================================
// DASHBOARD ROUTES
// ==========================================

app.use("/api/dashboard", dashboardRoutes);

// ==========================================
// TRANSACTION ROUTES
// ==========================================

app.use("/api/transactions", transactionRoutes);

// ==========================================
// CATEGORY ROUTES
// ==========================================

app.use("/api/categories", categoryRoutes);

// ==========================================
// SAVINGS ROUTES
// ==========================================

app.use("/api/savings", savingRoutes);

// ==========================================
// BUDGET ROUTES
// ==========================================

app.use("/api/budgets", budgetRoutes);

// ==========================================
// SETTINGS ROUTES
// ==========================================

app.use("/api/settings", settingsRoutes);

// ==========================================
// 404 - ROUTE NOT FOUND
// ==========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
});

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use((error, req, res, next) => {
  console.error("SERVER ERROR:", error);

  if (res.headersSent) {
    return next(error);
  }

  res.status(error.status || 500).json({
    success: false,
    message: error.message || "Internal Server Error",
  });
});

// ==========================================
// START SERVER
// ==========================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log("------------------------------------");
      console.log("MoneyTrack Server Started");
      console.log(`Server: http://localhost:${PORT}`);
      console.log("Client: http://localhost:5173");
      console.log("Admin:  http://localhost:5174");
      console.log("------------------------------------");
    });
  } catch (error) {
    console.error("Database Connection Error:", error);
    process.exit(1);
  }
};

startServer();
