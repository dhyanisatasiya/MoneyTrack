
import mongoose from "mongoose";
import Saving from "../models/Saving.js";
import SavingTransaction from "../models/SavingTransaction.js";

// =====================================
// GET ALL SAVINGS GOALS
// GET /api/savings/my
// =====================================

export const getSavings = async (req, res) => {
  try {
    const goals = await Saving.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: goals.length,
      goals,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// CREATE SAVINGS GOAL
// POST /api/savings
// =====================================

export const addSaving = async (req, res) => {
  try {
    const {
      title,
      targetAmount,
      deadline,
      description,
      category,
    } = req.body;

    if (!title || !targetAmount || Number(targetAmount) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Title and valid target amount are required.",
      });
    }

    const goal = await Saving.create({
      user: req.user._id,
      title: title.trim(),
      targetAmount: Number(targetAmount),
      savedAmount: 0,
      deadline: deadline || undefined,
      description: description || "",
      category: category || "General",
      status: "active",
    });

    res.status(201).json({
      success: true,
      message: "Savings goal created successfully.",
      goal,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// UPDATE SAVINGS GOAL
// PUT /api/savings/:id
// =====================================

export const updateSaving = async (req, res) => {
  try {
    const goal = await Saving.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: "Savings goal not found.",
      });
    }

    const {
      title,
      targetAmount,
      deadline,
      description,
      category,
      status,
    } = req.body;

    if (title !== undefined) goal.title = title.trim();

    if (targetAmount !== undefined) {
      const target = Number(targetAmount);

      if (!Number.isFinite(target) || target <= 0) {
        return res.status(400).json({
          success: false,
          message: "Enter a valid target amount.",
        });
      }

      goal.targetAmount = target;
    }

    if (deadline !== undefined) {
      goal.deadline = deadline || undefined;
    }

    if (description !== undefined) {
      goal.description = description;
    }

    if (category !== undefined) {
      goal.category = category;
    }

    if (status !== undefined) {
      goal.status = status;
    } else {
      goal.status =
        goal.savedAmount >= goal.targetAmount ? "completed" : "active";
    }

    await goal.save();

    res.status(200).json({
      success: true,
      message: "Savings goal updated successfully.",
      goal,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// DELETE SAVINGS GOAL
// DELETE /api/savings/:id
// =====================================

export const deleteSaving = async (req, res) => {
  try {
    const goal = await Saving.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: "Savings goal not found.",
      });
    }

    // Delete transactions belonging to this goal
    await SavingTransaction.deleteMany({
      goalId: goal._id,
      user: req.user._id,
    });

    await goal.deleteOne();

    res.status(200).json({
      success: true,
      message: "Savings goal and its transactions deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// GET SAVINGS TRANSACTIONS
// GET /api/savings/transactions/my
// =====================================

export const getSavingsTransactions = async (req, res) => {
  try {
    const savings = await SavingTransaction.find({
      user: req.user._id,
    })
      .populate("goalId", "title targetAmount")
      .sort({ date: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: savings.length,
      savings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// ADD SAVINGS TRANSACTION
// POST /api/savings/transactions
// =====================================

export const addSavingTransaction = async (req, res) => {
  try {
    const {
      title,
      amount,
      goalId,
      date,
      description,
    } = req.body;

    const savingAmount = Number(amount);

    if (
      !title ||
      !goalId ||
      !mongoose.Types.ObjectId.isValid(goalId) ||
      !Number.isFinite(savingAmount) ||
      savingAmount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid title, goal and amount.",
      });
    }

    const goal = await Saving.findOne({
      _id: goalId,
      user: req.user._id,
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: "Selected savings goal not found.",
      });
    }

    if (goal.status === "paused") {
      return res.status(400).json({
        success: false,
        message: "This savings goal is paused.",
      });
    }

    const transaction = await SavingTransaction.create({
      user: req.user._id,
      goalId: goal._id,
      title: title.trim(),
      amount: savingAmount,
      date: date || new Date(),
      description: description || "",
    });

    // Update the goal's saved amount
    goal.savedAmount += savingAmount;

    goal.status =
      goal.savedAmount >= goal.targetAmount ? "completed" : "active";

    await goal.save();

    const populatedTransaction = await SavingTransaction.findById(
      transaction._id
    ).populate("goalId", "title targetAmount");

    res.status(201).json({
      success: true,
      message: "Savings amount added successfully.",
      saving: populatedTransaction,
      goal,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// DELETE SAVINGS TRANSACTION
// DELETE /api/savings/transactions/:id
// =====================================

export const deleteSavingTransaction = async (req, res) => {
  try {
    const transaction = await SavingTransaction.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Savings transaction not found.",
      });
    }

    const goal = await Saving.findOne({
      _id: transaction.goalId,
      user: req.user._id,
    });

    if (goal) {
      goal.savedAmount = Math.max(
        0,
        goal.savedAmount - transaction.amount
      );

      goal.status =
        goal.savedAmount >= goal.targetAmount ? "completed" : "active";

      await goal.save();
    }

    await transaction.deleteOne();

    res.status(200).json({
      success: true,
      message: "Savings transaction deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
