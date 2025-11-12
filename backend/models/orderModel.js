// src/models/orderModel.js (New File)
import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  items: [
    {
      productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
      },
      productName: { type: String },
      quantity: { type: Number },
      price: { type: Number },
    },
  ],
  totalPrice: { type: Number },
  shippingFee: { type: Number },
  userInfo: {
    phoneNo: { type: String },
    city: { type: String },
    adress: { type: String },
    zipCode: { type: String },
  },
  status: {
    type: String,
    enum: ["pending", "confirmed", "done", "canceled"],
    default: "pending",
  },
}, { timestamps: true });

export const Order = mongoose.model("Order", orderSchema);

