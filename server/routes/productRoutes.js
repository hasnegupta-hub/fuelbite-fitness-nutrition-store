
import express from "express";
import Product from "../models/Product.js";

const router = express.Router();

// GET all products
router.get("/", async (req, res) => {
  try {
    const products = await Product.find()
      .sort({ newestRank: -1 })
      .lean();

    res.status(200).json({
      status: "success",
      count: products.length,
      data: products,
    });
  } catch (error) {
    console.error("Error fetching products:", error);

    res.status(500).json({
      status: "error",
      message: "Unable to fetch products",
    });
  }
});

// GET one product by ID or slug
router.get("/:id", async (req, res) => {
  try {
   const product = await Product.findOne({
  $or: [
    { id: req.params.id },
    { slug: req.params.id },
  ],
}).lean();

    if (!product) {
      return res.status(404).json({
        status: "error",
        message: "Product not found",
      });
    }

    res.status(200).json({
      status: "success",
      data: product,
    });
  } catch (error) {
    console.error("Error fetching product:", error);

    res.status(500).json({
      status: "error",
      message: "Unable to fetch product",
    });
  }
});

export default router;
