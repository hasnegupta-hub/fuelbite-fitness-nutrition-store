
import mongoose from "mongoose";
import express from "express";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Cart from "../models/Cart.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(requireAuth);

// Format database orders before sending them to the frontend.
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

  // Customer and delivery details
  customerName: order.customerName,
  phone: order.phone,
  email: order.email,
  street: order.street,
  city: order.city,
  state: order.state,
  pinCode: order.pinCode,

  // Payment and pricing
  paymentMethod: order.paymentMethod,
  subtotal: order.subtotal,
  delivery: order.delivery,
  discount: order.discount,
  couponCode: order.couponCode,
  total: order.total,

  // Products
  itemsSummary: order.itemsSummary,
  items: order.items,
});

// GET all orders belonging to the logged-in user.
router.get("/", async (req, res, next) => {
  try {
    const orders = await Order.find({
      user: req.authUser._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      status: "success",
      data: orders.map(formatOrder),
    });
  } catch (error) {
    next(error);
  }
});

// POST a new order.
router.post("/", async (req, res, next) => {
  try {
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
    } = req.body;

    // 1. Validate customer details.
    if (
      typeof customerName !== "string" ||
      !customerName.trim() ||
      typeof phone !== "string" ||
      !/^[0-9]{10}$/.test(phone) ||
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof street !== "string" ||
      !street.trim() ||
      typeof city !== "string" ||
      !city.trim() ||
      typeof state !== "string" ||
      !state.trim() ||
      typeof pinCode !== "string" ||
      !/^[0-9]{6}$/.test(pinCode) ||
      typeof paymentMethod !== "string" ||
      ![
        "Paid via UPI",
        "Paid via Card",
        "Paid via Net Banking",
        "Cash on Delivery",
      ].includes(paymentMethod) ||
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 100 ||
      (couponCode !== undefined &&
        typeof couponCode !== "string")
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid order details.",
      });
    }

    // 2. Validate products and calculate subtotal using database prices.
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
        return res.status(400).json({
          status: "error",
          message: "One or more order items are invalid.",
        });
      }

      const product = await Product.findOne({ id: item.id });

      if (!product) {
        return res.status(400).json({
          status: "error",
          message: `Product not found: ${item.id}`,
        });
      }

      const qty = Number(item.qty);
      const price = product.price;

      orderItems.push({
        id: product.id,
        name: product.name,
        variant: item.variant.trim(),
        price,
        qty,
        img: product.img || "",
      });

      subtotal += price * qty;
    }

    // 3. Calculate delivery charges.
    const delivery = subtotal >= 999 ? 0 : 79;

    // 4. Validate and calculate coupon.
    const normalizedCoupon = (couponCode || "")
      .trim()
      .toUpperCase();

    let discount = 0;

    if (normalizedCoupon) {
      if (normalizedCoupon !== "FUEL15") {
        return res.status(400).json({
          status: "error",
          message: "Invalid coupon code.",
        });
      }

      if (subtotal < 4000) {
        return res.status(400).json({
          status: "error",
          message: "FUEL15 requires a minimum subtotal of ₹4,000.",
        });
      }

      // 15% discount on product subtotal only.
      discount = Math.round(subtotal * 0.15);
    }

    // 5. Calculate final total.
    const total = subtotal + delivery - discount;

    // 6. Prepare order summary.
    const itemsSummary = orderItems
      .map((item) => `${item.name} × ${item.qty}`)
      .join(" + ");

    const orderNumber = `FB-${new Date().getFullYear()}-${new mongoose.Types.ObjectId()
      .toString()
      .slice(-6)
      .toUpperCase()}`;

    // 7. Save complete order.
    const order = await Order.create({
      orderNumber,
      user: req.authUser._id,

      customerName: customerName.trim(),
      phone,
      email: email.trim().toLowerCase(),
      street: street.trim(),
      city: city.trim(),
      state: state.trim(),
      pinCode,

      paymentMethod: paymentMethod.trim(),

      subtotal,
      delivery,
      discount,
      couponCode: normalizedCoupon,
      total,

      itemsSummary,
      items: orderItems,
    });

    // 8. Clear the user's database cart after order creation.
    await Cart.findOneAndUpdate(
      { user: req.authUser._id },
      { $set: { items: [] } }
    );

    // 9. Return the saved order.
    return res.status(201).json({
      status: "success",
      message: "Order placed successfully.",
      data: formatOrder(order),
    });
  } catch (error) {
    next(error);
  }
});

export default router;
