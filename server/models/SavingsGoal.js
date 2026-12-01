
import mongoose from "mongoose";

const savingsGoalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: [true, "Goal title is required"],
      trim: true,
    },

    targetAmount: {
      type: Number,
      required: [true, "Target amount is required"],
      min: [1, "Target amount must be greater than zero"],
    },

    savedAmount: {
      type: Number,
      default: 0,
      min: [0, "Saved amount cannot be negative"],
    },

    deadline: {
      type: Date,
      required: [true, "Target date is required"],
    },

    category: {
      type: String,
      enum: [
        "Personal",
        "Travel",
        "Electronics",
        "Home",
        "Vehicle",
        "Education",
      ],
      default: "Personal",
    },

    status: {
      type: String,
      enum: ["active", "completed"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

savingsGoalSchema.index({ userId: 1, createdAt: -1 });

const SavingsGoal = mongoose.model(
  "SavingsGoal",
  savingsGoalSchema
);

export default SavingsGoal;
