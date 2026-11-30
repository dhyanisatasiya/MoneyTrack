
import Transaction from "../models/Transaction.js";
import Saving from "../models/Saving.js";
import Budget from "../models/Budget.js";
import User from "../models/User.js";
import Category from "../models/Category.js";

// =====================================
// CLIENT DASHBOARD
// =====================================
export const getClientDashboard = async (req, res) => {
  try {
    const userId = req.user._id;

    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();

    // Get all client transactions
    const transactions = await Transaction.find({
      userId,
    })
      .populate("category", "name icon color")
      .sort({ date: -1 });

    // Separate Income and Expense
    const incomeRecords = transactions.filter(
      (item) => item.type === "income"
    );

    const expenseRecords = transactions.filter(
      (item) => item.type === "expense"
    );

    // Total Income
    const totalIncome = incomeRecords.reduce(
      (total, item) => total + Number(item.amount || 0),
      0
    );

    // Total Expenses
    const totalExpenses = expenseRecords.reduce(
      (total, item) => total + Number(item.amount || 0),
      0
    );

    // Balance
    const balance = totalIncome - totalExpenses;

    // Get Savings
    const savingsRecords = await Saving.find({
      userId,
    });

    const totalSaved = savingsRecords.reduce(
      (total, item) => total + Number(item.savedAmount || 0),
      0
    );

    const totalTarget = savingsRecords.reduce(
      (total, item) => total + Number(item.targetAmount || 0),
      0
    );

    // Get Current Month Budgets
    const budgetRecords = await Budget.find({
      userId,
      month: currentMonth,
      year: currentYear,
    });

    const totalBudget = budgetRecords.reduce(
      (total, item) => total + Number(item.amount || 0),
      0
    );

    const totalSpent = budgetRecords.reduce(
      (total, item) => total + Number(item.spentAmount || 0),
      0
    );

    const remainingBudget = totalBudget - totalSpent;

    // Recent Transactions
    const recentTransactions = transactions
      .slice(0, 5)
      .map((item) => ({
        _id: item._id,
        title: item.title,
        amount: Number(item.amount || 0),
        type: item.type,
        date: item.date,
        category: item.category,
      }));

    // Monthly Summary - Last 6 Months
    const monthlySummary = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date(
        currentYear,
        currentMonth - 1 - i,
        1
      );

      const month = date.getMonth() + 1;
      const year = date.getFullYear();

      const monthTransactions = transactions.filter((item) => {
        const itemDate = new Date(item.date);

        return (
          itemDate.getMonth() + 1 === month &&
          itemDate.getFullYear() === year
        );
      });

      const monthIncome = monthTransactions
        .filter((item) => item.type === "income")
        .reduce(
          (total, item) => total + Number(item.amount || 0),
          0
        );

      const monthExpense = monthTransactions
        .filter((item) => item.type === "expense")
        .reduce(
          (total, item) => total + Number(item.amount || 0),
          0
        );

      monthlySummary.push({
        month,
        year,
        type: "income",
        total: monthIncome,
      });

      monthlySummary.push({
        month,
        year,
        type: "expense",
        total: monthExpense,
      });
    }

    // Response
    return res.status(200).json({
      success: true,
      message: "Dashboard data fetched successfully.",

      dashboard: {
        income: totalIncome,
        expenses: totalExpenses,
        balance,

        savings: {
          totalSaved,
          totalTarget,
        },

        budget: {
          totalBudget,
          totalSpent,
          remaining: remainingBudget,
        },

        recentTransactions,
        monthlySummary,
      },
    });
  } catch (error) {
    console.error("Client Dashboard Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard data.",
      error: error.message,
    });
  }
};

// =====================================
// ADMIN DASHBOARD
// =====================================
export const getAdminDashboard = async (req, res) => {
  try {
    // Total registered clients
    const totalUsers = await User.countDocuments({
      role: "user",
    });

    // Active clients
    const activeUsers = await User.countDocuments({
      role: "user",
      status: "active",
    });

    // Blocked clients
    const blockedUsers = await User.countDocuments({
      role: "user",
      status: "blocked",
    });

    // Get all transactions
    const transactions = await Transaction.find();

    // Total Income
    const totalIncome = transactions
      .filter((item) => item.type === "income")
      .reduce(
        (total, item) => total + Number(item.amount || 0),
        0
      );

    // Total Expenses
    const totalExpenses = transactions
      .filter((item) => item.type === "expense")
      .reduce(
        (total, item) => total + Number(item.amount || 0),
        0
      );

    // Total Transactions
    const totalTransactions = transactions.length;

    // Recent Transactions
    const recentTransactions = await Transaction.find()
      .populate("userId", "name email")
      .populate("category", "name icon color")
      .sort({ date: -1 })
      .limit(5);

    // Recent Clients
    const recentUsers = await User.find({
      role: "user",
    })
      .select("name email status createdAt")
      .sort({ createdAt: -1 })
      .limit(5);

    // Active Categories
    const totalCategories = await Category.countDocuments({
      isActive: true,
    });

    // Admin Dashboard Response
    return res.status(200).json({
      success: true,
      message: "Admin dashboard data fetched successfully.",

      dashboard: {
        totalUsers,
        activeUsers,
        blockedUsers,
        totalIncome,
        totalExpenses,
        totalTransactions,
        totalCategories,
        platformBalance: totalIncome - totalExpenses,
        recentTransactions,
        recentUsers,
      },
    });
  } catch (error) {
    console.error("Admin Dashboard Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch admin dashboard data.",
      error: error.message,
    });
  }
};
