
import Transaction from "../models/Transaction.js";
import Category from "../models/Category.js";

// ================= ADD TRANSACTION =================

export const addTransaction = async (req, res) => {
  try {
    const {
      title,
      type,
      amount,
      category,
      date,
      paymentMethod,
      description
    } = req.body;

    if (!title || !type || !amount || !category) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields"
      });
    }

    if (!["income", "expense"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid transaction type"
      });
    }

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount < 1) {
      return res.status(400).json({
        success: false,
        message: "Amount must be greater than zero"
      });
    }

    const selectedCategory = await Category.findOne({
      _id: category,
      type,
      isActive: true
    });

    if (!selectedCategory) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid active category"
      });
    }

    const transaction = await Transaction.create({
      userId: req.user._id,
      title: title.trim(),
      type,
      amount: numericAmount,
      category,
      date: date || Date.now(),
      paymentMethod,
      description
    });

    return res.status(201).json({
      success: true,
      message: "Transaction added successfully",
      transaction
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to add transaction",
      error: error.message
    });
  }
};


// ================= GET MY TRANSACTIONS =================

export const getMyTransactions = async (req, res) => {
  try {
    const { type, search, startDate, endDate } = req.query;

    const filter = {
      userId: req.user._id
    };

    if (type) {
      if (!["income", "expense"].includes(type)) {
        return res.status(400).json({
          success: false,
          message: "Invalid transaction type"
        });
      }

      filter.type = type;
    }

    if (search) {
      filter.title = {
        $regex: search.trim(),
        $options: "i"
      };
    }

    if (startDate || endDate) {
      filter.date = {};

      if (startDate) {
        const start = new Date(startDate);

        if (Number.isNaN(start.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid start date"
          });
        }

        filter.date.$gte = start;
      }

      if (endDate) {
        const end = new Date(endDate);

        if (Number.isNaN(end.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid end date"
          });
        }

        end.setHours(23, 59, 59, 999);
        filter.date.$lte = end;
      }
    }

    const transactions = await Transaction.find(filter)
      .populate("category", "name type icon color")
      .sort({ date: -1 });

    return res.status(200).json({
      success: true,
      totalTransactions: transactions.length,
      transactions
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch transactions",
      error: error.message
    });
  }
};


// ================= GET SINGLE TRANSACTION =================

export const getTransactionById = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user._id
    }).populate("category", "name type icon color");

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found"
      });
    }

    return res.status(200).json({
      success: true,
      transaction
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch transaction",
      error: error.message
    });
  }
};


// ================= UPDATE TRANSACTION =================

export const updateTransaction = async (req, res) => {
  try {
    const {
      title,
      type,
      amount,
      category,
      date,
      paymentMethod,
      description
    } = req.body;

    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found"
      });
    }

    const updatedType = type ?? transaction.type;

    if (!["income", "expense"].includes(updatedType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid transaction type"
      });
    }

    const updatedAmount =
      amount === undefined ? transaction.amount : Number(amount);

    if (!Number.isFinite(updatedAmount) || updatedAmount < 1) {
      return res.status(400).json({
        success: false,
        message: "Amount must be greater than zero"
      });
    }

    const updatedCategory = category ?? transaction.category;

    const selectedCategory = await Category.findOne({
      _id: updatedCategory,
      type: updatedType,
      isActive: true
    });

    if (!selectedCategory) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid active category"
      });
    }

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Title cannot be empty"
        });
      }

      transaction.title = title.trim();
    }

    transaction.type = updatedType;
    transaction.amount = updatedAmount;
    transaction.category = updatedCategory;

    if (date !== undefined) {
      transaction.date = date;
    }

    if (paymentMethod !== undefined) {
      transaction.paymentMethod = paymentMethod;
    }

    if (description !== undefined) {
      transaction.description = description;
    }

    await transaction.save();

    return res.status(200).json({
      success: true,
      message: "Transaction updated successfully",
      transaction
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update transaction",
      error: error.message
    });
  }
};


// ================= DELETE TRANSACTION =================

export const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Transaction deleted successfully"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete transaction",
      error: error.message
    });
  }
};


// ================= ADMIN: GET ALL TRANSACTIONS =================

export const getAllTransactions = async (req, res) => {
  try {
    const { type, search, userId } = req.query;

    const filter = {};

    if (type) {
      if (!["income", "expense"].includes(type)) {
        return res.status(400).json({
          success: false,
          message: "Invalid transaction type"
        });
      }

      filter.type = type;
    }

    if (userId) {
      filter.userId = userId;
    }

    if (search) {
      filter.title = {
        $regex: search.trim(),
        $options: "i"
      };
    }

    const transactions = await Transaction.find(filter)
      .populate("userId", "name email")
      .populate("category", "name type icon color")
      .sort({ date: -1 });

    return res.status(200).json({
      success: true,
      totalTransactions: transactions.length,
      transactions
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch all transactions",
      error: error.message
    });
  }
};
