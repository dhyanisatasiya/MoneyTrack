
import User from "../models/User.js";
import Setting from "../models/Setting.js";

const defaultPreferences = {
  language: "English",
  currency: "INR",
  dateFormat: "DD/MM/YYYY",
  compactSidebar: false,
  animations: true,
};

// GET SETTINGS
export const getSettings = async (req, res) => {
  try {
    const admin = await User.findById(req.user._id).select("-password");

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    let settings = await Setting.findOne({ admin: admin._id });

    if (!settings) {
      settings = await Setting.create({
        admin: admin._id,
        adminProfile: {
          name: admin.name || "",
          email: admin.email || "",
          phone: admin.phone || "",
          role: admin.role || "admin",
          avatar: admin.profileImage || "",
        },
        preferences: defaultPreferences,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Settings fetched successfully",
      settings: {
        adminProfile: {
          name: admin.name || "",
          email: admin.email || "",
          phone: admin.phone || "",
          role: admin.role || "admin",
          avatar: admin.profileImage || "",
        },
        preferences: {
          ...defaultPreferences,
          ...(settings.preferences?.toObject?.() || settings.preferences || {}),
        },
      },
    });
  } catch (error) {
    console.error("GET SETTINGS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE SETTINGS
export const updateSettings = async (req, res) => {
  try {
    const admin = await User.findById(req.user._id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    const { adminProfile = {}, preferences = {} } = req.body;

    // Update Name
    if (adminProfile.name !== undefined) {
      const name = String(adminProfile.name).trim();

      if (name.length < 2) {
        return res.status(400).json({
          success: false,
          message: "Name must contain at least 2 characters",
        });
      }

      admin.name = name;
    }

    // Update Email
    if (adminProfile.email !== undefined) {
      const email = String(adminProfile.email).trim().toLowerCase();

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          message: "Invalid email address",
        });
      }

      const existingUser = await User.findOne({
        email,
        _id: { $ne: admin._id },
      });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: "Email already exists",
        });
      }

      admin.email = email;
    }

    // Update Phone
    if (adminProfile.phone !== undefined) {
      admin.phone = String(adminProfile.phone).trim();
    }

    // Update Avatar
    if (adminProfile.avatar !== undefined) {
      admin.profileImage = String(adminProfile.avatar);
    }

    await admin.save();

    // Find or Create Settings
    let settings = await Setting.findOne({ admin: admin._id });

    if (!settings) {
      settings = new Setting({
        admin: admin._id,
      });
    }

    // Update Preferences
    const allowedKeys = [
      "language",
      "currency",
      "dateFormat",
      "compactSidebar",
      "animations",
    ];

    const currentPreferences =
      settings.preferences?.toObject?.() ||
      settings.preferences ||
      {};

    const updatedPreferences = {
      ...defaultPreferences,
      ...currentPreferences,
    };

    allowedKeys.forEach((key) => {
      if (preferences[key] !== undefined) {
        updatedPreferences[key] = preferences[key];
      }
    });

    settings.admin = admin._id;

    settings.adminProfile = {
      name: admin.name || "",
      email: admin.email || "",
      phone: admin.phone || "",
      role: admin.role || "admin",
      avatar: admin.profileImage || "",
    };

    settings.preferences = updatedPreferences;

    await settings.save();

    return res.status(200).json({
      success: true,
      message: "Settings updated successfully",
      settings,
    });
  } catch (error) {
    console.error("UPDATE SETTINGS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
