
import User from "../models/User.js";
import Transaction from "../models/Transaction.js";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

// =====================================
// GET LOGGED-IN USER / ADMIN PROFILE
// =====================================
export const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Account not found.",
      });
    }

    return res.status(200).json({ success: true, user });
  } catch (error) {
    console.error("Get Profile Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch profile.",
    });
  }
};

// =====================================
// UPDATE LOGGED-IN USER / ADMIN PROFILE
// =====================================
export const updateMyProfile = async (req, res) => {
  try {
    const {
      name, email, phone, location, dateOfBirth,
      gender, occupation, bio, profileImage, notifications,
    } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Account not found.",
      });
    }

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Name is required.",
        });
      }
      user.name = name.trim();
    }

    if (email !== undefined) {
      const normalizedEmail = email.trim().toLowerCase();

      if (!normalizedEmail) {
        return res.status(400).json({
          success: false,
          message: "Email is required.",
        });
      }

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id },
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "This email is already registered.",
        });
      }

      user.email = normalizedEmail;
    }

    if (phone !== undefined) user.phone = phone;
    if (location !== undefined) user.location = location;
    if (dateOfBirth !== undefined) user.dateOfBirth = dateOfBirth;
    if (gender !== undefined) user.gender = gender;
    if (occupation !== undefined) user.occupation = occupation;
    if (bio !== undefined) user.bio = bio;
    if (profileImage !== undefined) user.profileImage = profileImage;

    if (notifications !== undefined) {
      const allowedKeys = [
        "budgetAlerts",
        "transactionUpdates",
        "monthlyReports",
        "securityAlerts",
        "savingsReminders",
      ];

      allowedKeys.forEach((key) => {
        if (typeof notifications[key] === "boolean") {
          user.notifications[key] = notifications[key];
        }
      });
    }

    await user.save();

    const updatedUser = await User.findById(user._id).select("-password");

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update Profile Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update profile.",
    });
  }
};

// =====================================
// CHANGE LOGGED-IN USER / ADMIN PASSWORD
// =====================================
export const changeMyPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Please provide current and new password.",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must contain at least 6 characters.",
      });
    }

    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Account not found.",
      });
    }

    const isMatch = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (error) {
    console.error("Change Password Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update password.",
    });
  }
};

// =====================================
// ADMIN: GET ALL CLIENT USERS
// =====================================
export const getAllUsers = async (req, res) => {
  try {
    // Calculate transaction count, income and expense per user
    const transactionStats = await Transaction.aggregate([
      {
        $group: {
          _id: "$userId",
          totalTransactions: { $sum: 1 },
          totalIncome: {
            $sum: {
              $cond: [
                { $eq: ["$type", "income"] },
                "$amount",
                0,
              ],
            },
          },
          totalExpense: {
            $sum: {
              $cond: [
                { $eq: ["$type", "expense"] },
                "$amount",
                0,
              ],
            },
          },
        },
      },
    ]);

    const statsMap = new Map(
      transactionStats.map((item) => [
        String(item._id),
        item,
      ])
    );

    // Admin accounts are excluded
    const dbUsers = await User.find({ role: "user" })
      .select("-password")
      .sort({ createdAt: -1 });

    const users = dbUsers.map((user) => {
      const stats = statsMap.get(String(user._id));

      return {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        joined: user.createdAt,
        transactions: stats?.totalTransactions || 0,
        balance:
          (stats?.totalIncome || 0) -
          (stats?.totalExpense || 0),
        status: user.status,
      };
    });

    return res.status(200).json({
      success: true,
      totalUsers: users.length,
      users,
    });
  } catch (error) {
    console.error("Admin Get Users Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch users.",
    });
  }
};

// =====================================
// ADMIN: GET SINGLE CLIENT USER
// =====================================
export const getUserById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const user = await User.findOne({
      _id: req.params.id,
      role: "user",
    }).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const stats = await Transaction.aggregate([
      { $match: { userId: user._id } },
      {
        $group: {
          _id: null,
          totalTransactions: { $sum: 1 },
          totalIncome: {
            $sum: {
              $cond: [
                { $eq: ["$type", "income"] },
                "$amount",
                0,
              ],
            },
          },
          totalExpense: {
            $sum: {
              $cond: [
                { $eq: ["$type", "expense"] },
                "$amount",
                0,
              ],
            },
          },
        },
      },
    ]);

    const transactionStats = stats[0] || {};

    return res.status(200).json({
      success: true,
      user: {
        ...user.toObject(),
        transactions: transactionStats.totalTransactions || 0,
        balance:
          (transactionStats.totalIncome || 0) -
          (transactionStats.totalExpense || 0),
      },
    });
  } catch (error) {
    console.error("Admin Get User Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch user details.",
    });
  }
};

// =====================================
// ADMIN: CREATE CLIENT USER
// =====================================
export const createUser = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone?.trim() || "",
      password: hashedPassword,
      role: "user",
      status: "active",
    });

    const safeUser = await User.findById(user._id).select("-password");

    return res.status(201).json({
      success: true,
      message: "User created successfully.",
      user: safeUser,
    });
  } catch (error) {
    console.error("Admin Create User Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create user.",
    });
  }
};

// =====================================
// ADMIN: UPDATE CLIENT USER STATUS
// =====================================
export const updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    if (!["active", "blocked"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be active or blocked.",
      });
    }

    const user = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        role: "user",
      },
      { $set: { status } },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Client user not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `User ${status} successfully.`,
      user,
    });
  } catch (error) {
    console.error("Admin Update User Status Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update user status.",
    });
  }
};

// =====================================
// ADMIN: DELETE CLIENT USER
// =====================================
export const deleteUser = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const user = await User.findOne({
      _id: req.params.id,
      role: "user",
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Client user not found.",
      });
    }

    // Remove this user's transactions as well
    await Transaction.deleteMany({ userId: user._id });
    await User.deleteOne({ _id: user._id });

    return res.status(200).json({
      success: true,
      message: "User and their transactions deleted successfully.",
    });
  } catch (error) {
    console.error("Admin Delete User Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete user.",
    });
  }
};
