
import mongoose from "mongoose";

const settingSchema = new mongoose.Schema(
  {
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    adminProfile: {
      name: {
        type: String,
        default: "",
      },
      email: {
        type: String,
        default: "",
      },
      phone: {
        type: String,
        default: "",
      },
      role: {
        type: String,
        default: "admin",
      },
      avatar: {
        type: String,
        default: "",
      },
    },

    preferences: {
      language: {
        type: String,
        default: "English",
      },
      currency: {
        type: String,
        default: "INR",
      },
      dateFormat: {
        type: String,
        default: "DD/MM/YYYY",
      },
      compactSidebar: {
        type: Boolean,
        default: false,
      },
      animations: {
        type: Boolean,
        default: true,
      },
    },
  },
  {
    timestamps: true,
  }
);

const Setting = mongoose.model("Setting", settingSchema);

export default Setting;
