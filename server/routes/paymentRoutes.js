
import mongoose from "mongoose";
import crypto from "node:crypto";
import express from "express";
import Razorpay from "razorpay";

import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Cart from "../models/Cart.js";
import PaymentAttempt from "../models/PaymentAttempt.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(requireAuth);

const formatOrder = (order) => ({
  id: order.orderNumber,
  date: new Date(order.createdAt).toLocaleString("en-IN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }),
  status: order.status,
  customerName: order.customerName,
  phone: order.phone,
  email: order.email,
  street: order.street,
  city: order.city,
  state: order.state,
  pinCode: order.pinCode,
  paymentMethod: order.paymentMethod,
  paymentStatus: order.paymentStatus,
  subtotal: order.subtotal,
  delivery: order.delivery,
  discount: order.discount,
  couponCode: order.couponCode,
  total: order.total,
  itemsSummary: order.itemsSummary,
  items: order.items,
});

// Validate checkout details and calculate the order total.
const validateAndBuildOrder = async (body) => {
  const {
    customerName,
    phone,
    email,
    street,
    city,
    state,
    pinCode,
    paymentMethod,
    items,
    couponCode,
  } = body;

  if (
    typeof customerName !== "string" || !customerName.trim() ||
    typeof phone !== "string" || !/^[0-9]{10}$/.test(phone) ||
    typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof street !== "string" || !street.trim() ||
    typeof city !== "string" || !city.trim() ||
    typeof state !== "string" || !state.trim() ||
    typeof pinCode !== "string" || !/^[0-9]{6}$/.test(pinCode) ||
    !["Paid via UPI", "Paid via Card", "Paid via Net Banking"].includes(paymentMethod) ||
    !Array.isArray(items) || items.length === 0 || items.length > 100 ||
    (couponCode !== undefined && typeof couponCode !== "string")
  ) {
    throw new Error("Invalid order details.");
  }

  const orderItems = [];
  let subtotal = 0;

  for (const item of items) {
    if (
      !item ||
      typeof item.id !== "string" ||
      typeof item.variant !== "string" ||
      !item.variant.trim() ||
      !Number.isInteger(Number(item.qty)) ||
      Number(item.qty) < 1 ||
      Number(item.qty) > 100
    ) {
      throw new Error("One or more order items are invalid.");
    }

    const product = await Product.findOne({ id: item.id });

    if (!product) {
      throw new Error(`Product not found: ${item.id}`);
    }

    const qty = Number(item.qty);

    orderItems.push({
      id: product.id,
      name: product.name,
      variant: item.variant.trim(),
      price: product.price,
      qty,
      img: product.img || "",
    });

    subtotal += product.price * qty;
  }

  const delivery = subtotal >= 999 ? 0 : 79;
  const normalizedCoupon = (couponCode || "").trim().toUpperCase();

  let discount = 0;

  if (normalizedCoupon) {
    if (normalizedCoupon !== "FUEL15") {
      throw new Error("Invalid coupon code.");
    }

    if (subtotal < 4000) {
      throw new Error("FUEL15 requires a minimum subtotal of ₹4,000.");
    }

    discount = Math.round(subtotal * 0.15);
  }

  const total = subtotal + delivery - discount;

  return {
    customerName: customerName.trim(),
    phone,
    email: email.trim().toLowerCase(),
    street: street.trim(),
    city: city.trim(),
    state: state.trim(),
    pinCode,
    paymentMethod,
    subtotal,
    delivery,
    discount,
    couponCode: normalizedCoupon,
    total,
    items: orderItems,
    itemsSummary: orderItems
      .map((item) => `${item.name} × ${item.qty}`)
      .join(" + "),
  };
};

// DEMO PAYMENT - No real money is collected.
router.post("/demo", async (req, res) => {
  try {
    if (process.env.DEMO_PAYMENTS_ENABLED !== "true") {
      return res.status(403).json({
        status: "error",
        message: "Demo payments are currently disabled.",
      });
    }

    const details = await validateAndBuildOrder(req.body);

    const orderNumber = `FB-DEMO-${new Date().getFullYear()}-${new mongoose.Types.ObjectId()
      .toString()
      .slice(-6)
      .toUpperCase()}`;

    const order = await Order.create({
      orderNumber,
      user: req.authUser._id,
      ...details,
      paymentMethod: `DEMO - ${details.paymentMethod}`,
      paymentStatus: "demo",
    });

    await Cart.findOneAndUpdate(
      { user: req.authUser._id },
      { $set: { items: [] } }
    );

    return res.status(201).json({
      status: "success",
      message: "Demo order created. No real payment was collected.",
      data: formatOrder(order),
    });
  } catch (error) {
    console.error("Demo payment error:", error.message);

    return res.status(400).json({
      status: "error",
      message: error.message || "Unable to create demo order.",
    });
  }
});

// Create Razorpay order.
router.post("/create-order", async (req, res) => {
  try {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return res.status(500).json({
        status: "error",
        message: "Razorpay is not configured on the server.",
      });
    }

    const details = await validateAndBuildOrder(req.body);

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(details.total * 100),
      currency: "INR",
      receipt: `fb_${Date.now()}`,
    });

    await PaymentAttempt.create({
      user: req.authUser._id,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      orderDetails: details,
    });

    return res.status(201).json({
      status: "success",
      data: {
        razorpayOrderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
      },
    });
  } catch (error) {
    const message =
      error?.error?.description ||
      error?.message ||
      "Unable to create Razorpay order.";

    if (
      message === "Invalid order details." ||
      message.startsWith("One or more") ||
      message.startsWith("Product not found:") ||
      message.startsWith("Invalid coupon") ||
      message.startsWith("FUEL15")
    ) {
      return res.status(400).json({
        status: "error",
        message,
      });
    }

    console.error("Razorpay create-order error:", message);

    return res.status(500).json({
      status: "error",
      message,
    });
  }
});

// Verify Razorpay payment and save order.
router.post("/verify", async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      typeof razorpay_order_id !== "string" ||
      typeof razorpay_payment_id !== "string" ||
      typeof razorpay_signature !== "string" ||
      !/^[a-f0-9]{128}$/i.test(razorpay_signature) ||
      !process.env.RAZORPAY_KEY_ID ||
      !process.env.RAZORPAY_KEY_SECRET
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid payment verification details.",
      });
    }

    const attempt = await PaymentAttempt.findOne({
      razorpayOrderId: razorpay_order_id,
      user: req.authUser._id,
    });

    if (!attempt || attempt.status !== "created") {
      return res.status(400).json({
        status: "error",
        message: "Payment attempt not found or already processed.",
      });
    }

    // Verify payment signature.
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const expected = Buffer.from(expectedSignature, "hex");
    const received = Buffer.from(razorpay_signature, "hex");

    if (
      expected.length !== received.length ||
      !crypto.timingSafeEqual(expected, received)
    ) {
      return res.status(400).json({
        status: "error",
        message: "Payment signature verification failed.",
      });
    }

    // Verify payment directly with Razorpay.
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    if (
      payment.order_id !== attempt.razorpayOrderId ||
      payment.amount !== attempt.amount ||
      payment.currency !== attempt.currency ||
      payment.status !== "captured"
    ) {
      return res.status(400).json({
        status: "error",
        message: "Payment has not been confirmed as captured by Razorpay.",
      });
    }

    // Store the actual payment method.
    const paymentMethods = {
      upi: "Paid via UPI",
      card: "Paid via Card",
      netbanking: "Paid via Net Banking",
    };

    const actualPaymentMethod =
      paymentMethods[payment.method] || "Paid via Card";

    const details = {
      ...(attempt.orderDetails?.toObject?.() ?? attempt.orderDetails),
      paymentMethod: actualPaymentMethod,
    };

    // Create order only after successful payment verification.
    const orderNumber = `FB-${new Date().getFullYear()}-${new mongoose.Types.ObjectId()
      .toString()
      .slice(-6)
      .toUpperCase()}`;

    const order = await Order.create({
      orderNumber,
      user: req.authUser._id,
      ...details,
      paymentStatus: "paid",
    });

    attempt.status = "paid";
    await attempt.save();

    await Cart.findOneAndUpdate(
      { user: req.authUser._id },
      { $set: { items: [] } }
    );

    return res.status(201).json({
      status: "success",
      message: "Payment verified and order placed successfully.",
      data: formatOrder(order),
    });
  } catch (error) {
    console.error("Payment verification error:", error?.message || error);

    return res.status(500).json({
      status: "error",
      message:
        error?.error?.description ||
        error?.message ||
        "Payment verification failed.",
    });
  }
});

export default router;
