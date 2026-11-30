
import Category from "../models/Category.js";
import Transaction from "../models/Transaction.js";

// =====================================
// GET ALL CATEGORIES - ADMIN
// =====================================
export const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find()
      .sort({ createdAt: -1 })
      .lean();

    const transactionStats = await Transaction.aggregate([
      {
        $group: {
          _id: "$category",
          transactions: { $sum: 1 },
          amount: { $sum: "$amount" },
        },
      },
    ]);

    const statsMap = new Map(
      transactionStats.map((item) => [
        String(item._id),
        {
          transactions: item.transactions,
          amount: item.amount,
        },
      ])
    );

    const formattedCategories = categories.map((category) => {
      const stats = statsMap.get(String(category._id)) || {
        transactions: 0,
        amount: 0,
      };

      return {
        ...category,
        transactions: stats.transactions,
        amount: stats.amount,
      };
    });

    return res.status(200).json({
      success: true,
      totalCategories: formattedCategories.length,
      categories: formattedCategories,
    });
  } catch (error) {
    console.error("GET ALL CATEGORIES ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// ADD CATEGORY - ADMIN
// =====================================
export const addCategory = async (req, res) => {
  try {
    const {
      name,
      type,
      description,
      icon,
      color,
      status,
      isActive,
    } = req.body;

    if (!name || !type) {
      return res.status(400).json({
        success: false,
        message: "Category name and type are required.",
      });
    }

    const normalizedName = String(name).trim();
    const normalizedType = String(type).toLowerCase();

    if (!["income", "expense"].includes(normalizedType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category type.",
      });
    }

    const existingCategory = await Category.findOne({
      name: normalizedName,
      type: normalizedType,
    });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: "This category already exists for this type.",
      });
    }

    const category = await Category.create({
      name: normalizedName,
      type: normalizedType,
      description: description || "",
      icon: icon || "Wallet",
      color: color || "#3B82F6",
      isActive:
        typeof isActive === "boolean"
          ? isActive
          : status
            ? status === "Active"
            : true,
      createdBy: req.user?._id || null,
    });

    return res.status(201).json({
      success: true,
      message: "Category added successfully.",
      category: {
        ...category.toObject(),
        transactions: 0,
        amount: 0,
      },
    });
  } catch (error) {
    console.error("ADD CATEGORY ERROR:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This category already exists for this type.",
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// UPDATE CATEGORY - ADMIN
// =====================================
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      name,
      type,
      description,
      icon,
      color,
      status,
      isActive,
    } = req.body;

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    const normalizedType = type
      ? String(type).toLowerCase()
      : category.type;

    if (!["income", "expense"].includes(normalizedType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category type.",
      });
    }

    const updatedName = name
      ? String(name).trim()
      : category.name;

    const duplicate = await Category.findOne({
      _id: { $ne: id },
      name: updatedName,
      type: normalizedType,
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: "This category already exists for this type.",
      });
    }

    category.name = updatedName;
    category.type = normalizedType;
    category.description = description ?? category.description;
    category.icon = icon ?? category.icon;
    category.color = color ?? category.color;

    if (typeof isActive === "boolean") {
      category.isActive = isActive;
    } else if (status !== undefined) {
      category.isActive = status === "Active";
    }

    await category.save();

    return res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      category,
    });
  } catch (error) {
    console.error("UPDATE CATEGORY ERROR:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This category already exists for this type.",
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// DELETE CATEGORY - ADMIN
// =====================================
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    const usedInTransactions = await Transaction.exists({
      category: id,
    });

    if (usedInTransactions) {
      return res.status(400).json({
        success: false,
        message:
          "This category is used in transactions. Deactivate it instead of deleting.",
      });
    }

    await Category.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE CATEGORY ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// GET ACTIVE CATEGORIES - CLIENT
// =====================================
export const getActiveCategories = async (req, res) => {
  try {
    const categories = await Category.find({
      isActive: true,
    }).sort({ name: 1 });

    return res.status(200).json({
      success: true,
      totalCategories: categories.length,
      categories,
    });
  } catch (error) {
    console.error("GET ACTIVE CATEGORIES ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
