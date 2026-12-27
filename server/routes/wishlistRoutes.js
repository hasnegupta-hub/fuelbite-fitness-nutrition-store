
import express from "express";
import Wishlist from "../models/Wishlist.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

// All wishlist routes require authentication.
router.use(requireAuth);

// GET the logged-in user's wishlist
router.get("/", async (req, res, next) => {
  try {
    const wishlist = await Wishlist.findOne({
      user: req.authUser._id,
    });

    res.status(200).json({
      status: "success",
      data: wishlist ? wishlist.productIds : [],
    });
  } catch (error) {
    next(error);
  }
});

// SAVE or update the wishlist
router.put("/", async (req, res, next) => {
  try {
    const { productIds } = req.body;

    if (
      !Array.isArray(productIds) ||
      productIds.length > 100 ||
      !productIds.every(
        (id) => typeof id === "string" && id.trim().length > 0
      )
    ) {
      return res.status(400).json({
        status: "error",
        message: "Invalid wishlist data.",
      });
    }

    const uniqueProductIds = [...new Set(productIds)];

    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.authUser._id },
      { $set: { productIds: uniqueProductIds } },
      {
        upsert: true,
        returnDocument: "after",
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.status(200).json({
      status: "success",
      message: "Wishlist saved successfully.",
      data: wishlist.productIds,
    });
  } catch (error) {
    next(error);
  }
});

// CLEAR the wishlist
router.delete("/", async (req, res, next) => {
  try {
    await Wishlist.findOneAndUpdate(
      { user: req.authUser._id },
      { $set: { productIds: [] } },
      {
        upsert: true,
        returnDocument: "after",
      }
    );

    res.status(200).json({
      status: "success",
      message: "Wishlist cleared successfully.",
      data: [],
    });
  } catch (error) {
    next(error);
  }
});

export default router;
