
import express from "express";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(requireAuth);

// GET logged-in user's cart
router.get("/", async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.authUser._id });

    res.json({
      status: "success",
      data: cart?.items || [],
    });
  } catch (error) {
    next(error);
  }
});

// UPDATE logged-in user's cart
router.put("/", async (req, res, next) => {
  try {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length > 100) {
      return res.status(400).json({
        status: "error",
        message: "Invalid cart items.",
      });
    }

    const validatedItems = [];

    for (const item of items) {
      if (
        !item ||
        typeof item.id !== "string" ||
        typeof item.variant !== "string" ||
        !item.variant.trim() ||
        !Number.isInteger(item.qty) ||
        item.qty < 1 ||
        item.qty > 100
      ) {
        return res.status(400).json({
          status: "error",
          message: "Invalid cart item details.",
        });
      }

      // Build Stack items need separate checkout support.
      if (item.id.endsWith("-stack")) {
        return res.status(400).json({
          status: "error",
          message: "Build Stack cart items are not yet supported.",
        });
      }

      const product = await Product.findOne({ id: item.id });

      if (!product) {
        return res.status(400).json({
          status: "error",
          message: `Product ${item.id} is no longer available.`,
        });
      }

      // Accept standalone and combined flavour/pack-size variants.
      const validVariants = [
        product.flavour,
        product.packSize,
        ...(product.flavours || []),
        ...(product.flavours || []).map((flavour) =>
          `${flavour} • ${product.packSize}`
        ),
      ].filter(Boolean);

      if (!validVariants.includes(item.variant)) {
        return res.status(400).json({
          status: "error",
          message: `Invalid variant for ${product.name}: ${item.variant}`,
        });
      }

      validatedItems.push({
        id: product.id,
        name: product.name,
        variant: item.variant,
        price: product.price,
        qty: item.qty,
        img: product.img,
      });
    }

    // Save cart separately for each logged-in user.
    const cart = await Cart.findOneAndUpdate(
      { user: req.authUser._id },
      { $set: { items: validatedItems } },
      {
        upsert: true,
        returnDocument: "after",
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.json({
      status: "success",
      data: cart.items,
    });
  } catch (error) {
    next(error);
  }
});

// CLEAR logged-in user's cart
router.delete("/", async (req, res, next) => {
  try {
    const cart = await Cart.findOneAndUpdate(
      { user: req.authUser._id },
      { $set: { items: [] } },
      {
        upsert: true,
        returnDocument: "after",
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.json({
      status: "success",
      data: cart.items,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
