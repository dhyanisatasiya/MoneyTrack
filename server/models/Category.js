
import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    type: {
      type: String,
      enum: ["income", "expense"],
      required: true
    },

    description: {
      type: String,
      default: ""
    },

    icon: {
      type: String,
      default: "wallet"
    },

    color: {
      type: String,
      default: "#3B82F6"
    },

    isActive: {
      type: Boolean,
      default: true
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Same name can exist for different transaction types
categorySchema.index(
  { name: 1, type: 1 },
  { unique: true }
);

const Category = mongoose.model(
  "Category",
  categorySchema
);

export default Category;
