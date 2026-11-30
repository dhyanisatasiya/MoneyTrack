
import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    title: {
      type: String,
      required: true,
      trim: true
    },

    type: {
      type: String,
      enum: ["income", "expense"],
      required: true
    },

    amount: {
      type: Number,
      required: true,
      min: 1
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true
    },

    date: {
      type: Date,
      required: true,
      default: Date.now
    },

    paymentMethod: {
      type: String,
      enum: [
        "cash",
        "bank",
        "upi",
        "credit_card",
        "debit_card",
        "other"
      ],
      default: "cash"
    },

    description: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

// Faster user-wise transaction search
transactionSchema.index({ userId: 1, date: -1 });

const Transaction = mongoose.model(
  "Transaction",
  transactionSchema
);

export default Transaction;
