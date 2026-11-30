
import Budget from "../models/Budget.js";
import Transaction from "../models/Transaction.js";
import Category from "../models/Category.js";

// ================= UPDATE BUDGET SPENT AMOUNT =================

const syncBudgetSpent = async (budget) => {
  const transactions = await Transaction.find({
    userId: budget.userId,
    category: budget.categoryId,
    type: "expense",
    date: {
      $gte: budget.startDate,
      $lte: budget.endDate
    }
  });

  const spentAmount = transactions.reduce(
    (total, transaction) => total + transaction.amount,
    0
  );

  budget.spentAmount = spentAmount;

  if (spentAmount >= budget.amount) {
    budget.status = "completed";
  } else {
    budget.status = "active";
  }

  await budget.save();

  return budget;
};


// ================= CREATE BUDGET =================

export const createBudget = async (req, res) => {
  try {
    const {
      title,
      categoryId,
      amount,
      month,
      year,
      startDate,
      endDate
    } = req.body;

    if (
      !title ||
      !categoryId ||
      amount === undefined ||
      !month ||
      !year ||
      !startDate ||
      !endDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields"
      });
    }

    const numericAmount = Number(amount);
    const numericMonth = Number(month);
    const numericYear = Number(year);

    if (!Number.isFinite(numericAmount) || numericAmount < 1) {
      return res.status(400).json({
        success: false,
        message: "Budget amount must be greater than zero"
      });
    }

    if (
      !Number.isInteger(numericMonth) ||
      numericMonth < 1 ||
      numericMonth > 12 ||
      !Number.isInteger(numericYear) ||
      numericYear < 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid budget month or year"
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      start > end
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid budget date range"
      });
    }

    const category = await Category.findOne({
      _id: categoryId,
      type: "expense",
      isActive: true
    });

    if (!category) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid expense category"
      });
    }

    const existingBudget = await Budget.findOne({
      userId: req.user._id,
      categoryId,
      month: numericMonth,
      year: numericYear
    });

    if (existingBudget) {
      return res.status(409).json({
        success: false,
        message: "Budget already exists for this category and month"
      });
    }

    const budget = await Budget.create({
      userId: req.user._id,
      title: title.trim(),
      categoryId,
      amount: numericAmount,
      month: numericMonth,
      year: numericYear,
      startDate: start,
      endDate: end
    });

    await syncBudgetSpent(budget);

    return res.status(201).json({
      success: true,
      message: "Budget created successfully",
      budget
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create budget",
      error: error.message
    });
  }
};


// ================= GET MY BUDGETS =================

export const getMyBudgets = async (req, res) => {
  try {
    const { month, year, status } = req.query;

    const filter = {
      userId: req.user._id
    };

    if (month) filter.month = Number(month);
    if (year) filter.year = Number(year);

    if (status) {
      if (!["active", "completed"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid budget status"
        });
      }

      filter.status = status;
    }

    const budgets = await Budget.find(filter)
      .populate("categoryId", "name icon color")
      .sort({ year: -1, month: -1 });

    // Refresh spent amounts from actual expenses
    for (const budget of budgets) {
      await syncBudgetSpent(budget);
    }

    const updatedBudgets = await Budget.find(filter)
      .populate("categoryId", "name icon color")
      .sort({ year: -1, month: -1 });

    return res.status(200).json({
      success: true,
      totalBudgets: updatedBudgets.length,
      budgets: updatedBudgets
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch budgets",
      error: error.message
    });
  }
};


// ================= GET SINGLE BUDGET =================

export const getBudgetById = async (req, res) => {
  try {
    const budget = await Budget.findOne({
      _id: req.params.id,
      userId: req.user._id
    }).populate("categoryId", "name icon color");

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: "Budget not found"
      });
    }

    await syncBudgetSpent(budget);

    const updatedBudget = await Budget.findById(budget._id)
      .populate("categoryId", "name icon color");

    return res.status(200).json({
      success: true,
      budget: updatedBudget
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch budget",
      error: error.message
    });
  }
};


// ================= UPDATE BUDGET =================

export const updateBudget = async (req, res) => {
  try {
    const {
      title,
      categoryId,
      amount,
      month,
      year,
      startDate,
      endDate
    } = req.body;

    const budget = await Budget.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: "Budget not found"
      });
    }

    const updatedCategoryId = categoryId ?? budget.categoryId;

    const category = await Category.findOne({
      _id: updatedCategoryId,
      type: "expense",
      isActive: true
    });

    if (!category) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid expense category"
      });
    }

    const updatedAmount =
      amount === undefined ? budget.amount : Number(amount);

    if (!Number.isFinite(updatedAmount) || updatedAmount < 1) {
      return res.status(400).json({
        success: false,
        message: "Budget amount must be greater than zero"
      });
    }

    const updatedMonth = month === undefined
      ? budget.month
      : Number(month);

    const updatedYear = year === undefined
      ? budget.year
      : Number(year);

    if (
      !Number.isInteger(updatedMonth) ||
      updatedMonth < 1 ||
      updatedMonth > 12 ||
      !Number.isInteger(updatedYear) ||
      updatedYear < 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid budget month or year"
      });
    }

    const updatedStart = startDate === undefined
      ? budget.startDate
      : new Date(startDate);

    const updatedEnd = endDate === undefined
      ? budget.endDate
      : new Date(endDate);

    if (
      Number.isNaN(updatedStart.getTime()) ||
      Number.isNaN(updatedEnd.getTime()) ||
      updatedStart > updatedEnd
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid budget date range"
      });
    }

    const duplicateBudget = await Budget.findOne({
      userId: req.user._id,
      categoryId: updatedCategoryId,
      month: updatedMonth,
      year: updatedYear,
      _id: { $ne: budget._id }
    });

    if (duplicateBudget) {
      return res.status(409).json({
        success: false,
        message: "Budget already exists for this category and month"
      });
    }

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Budget title cannot be empty"
        });
      }

      budget.title = title.trim();
    }

    budget.categoryId = updatedCategoryId;
    budget.amount = updatedAmount;
    budget.month = updatedMonth;
    budget.year = updatedYear;
    budget.startDate = updatedStart;
    budget.endDate = updatedEnd;

    await syncBudgetSpent(budget);

    return res.status(200).json({
      success: true,
      message: "Budget updated successfully",
      budget
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update budget",
      error: error.message
    });
  }
};


// ================= DELETE BUDGET =================

export const deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: "Budget not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Budget deleted successfully"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete budget",
      error: error.message
    });
  }
};


// ================= ADMIN: GET ALL BUDGETS =================

export const getAllBudgets = async (req, res) => {
  try {
    const { month, year, userId, status } = req.query;

    const filter = {};

    if (month) filter.month = Number(month);
    if (year) filter.year = Number(year);
    if (userId) filter.userId = userId;

    if (status) {
      if (!["active", "completed"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid budget status"
        });
      }

      filter.status = status;
    }

    const budgets = await Budget.find(filter)
      .populate("userId", "name email")
      .populate("categoryId", "name icon color")
      .sort({ year: -1, month: -1 });

    return res.status(200).json({
      success: true,
      totalBudgets: budgets.length,
      budgets
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch all budgets",
      error: error.message
    });
  }
};
