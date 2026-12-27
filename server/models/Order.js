import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    variant: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    qty: { type: Number, required: true, min: 1 },
    img: { type: String, default: "" },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    street: {
      type: String,
      trim: true,
    },
    state: {
      type: String,
      trim: true,
    },
    pinCode: {
      type: String,
      trim: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },
   paymentMethod: {
  type: String,
  required: true,
},
paymentStatus: {
  type: String,
  enum: ["pending", "paid", "demo"],
  default: "pending",
},
    status: {
      type: String,
      enum: ["Confirmed", "Packed", "In Transit", "Delivered"],
      default: "Confirmed",
    },

    subtotal: {
      type: Number,
      min: 0,
    },
    delivery: {
      type: Number,
      min: 0,
    },
    discount: {
      type: Number,
      min: 0,
    },
    couponCode: {
      type: String,
      default: "",
    },

    total: {
      type: Number,
      required: true,
      min: 0,
    },
    itemsSummary: {
      type: String,
      required: true,
    },
    items: {
      type: [orderItemSchema],
      required: true,
    },
  },
  { timestamps: true }
);

const Order =
  mongoose.models.Order || mongoose.model("Order", orderSchema);

export default Order;