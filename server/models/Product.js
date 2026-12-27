
import mongoose from "mongoose";

const nutritionFactSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    value: { type: String, required: true },
    indent: { type: Boolean, default: false },
    accent: {
      type: String,
      enum: ["primary", "tertiary", "muted"],
    },
  },
  { _id: false }
);

const productReviewSchema = new mongoose.Schema(
  {
    author: { type: String, required: true },
    city: { type: String, required: true },
    rating: { type: String, required: true },
    comment: { type: String, required: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: { type: String, required: true },
    shortName: { type: String, required: true },
    flavour: { type: String, required: true },
    packSize: { type: String, required: true },
    flavours: { type: [String], default: [] },

    category: {
      type: String,
      required: true,
      enum: [
        "Protein Snacks",
        "Protein Supplements",
        "Performance Nutrition",
        "Healthy Essentials",
      ],
    },

    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0 },
    protein: { type: Number, required: true, min: 0 },
    macroLabel: { type: String, required: true },
    rating: { type: Number, min: 0, max: 5 },
    reviews: { type: Number, min: 0 },

    badge: {
      type: String,
      enum: ["BESTSELLER", "NEW", "POPULAR"],
    },
    badgeTone: {
      type: String,
      enum: ["primary", "secondary", "tertiary"],
    },

    diet: { type: [String], default: [] },
    img: { type: String, required: true },
    gallery: { type: [String], default: [] },
    newestRank: { type: Number, default: 0 },

    description: { type: String, required: true },
    ingredients: { type: String, required: true },
    usage: { type: String, required: true },
    allergens: { type: String, required: true },
    servingSummary: { type: String, required: true },

    nutritionFacts: {
      type: [nutritionFactSchema],
      default: [],
    },
    customerReviews: {
      type: [productReviewSchema],
      default: [],
    },
  },
  { timestamps: true }
);

const Product =
  mongoose.models.Product ||
  mongoose.model("Product", productSchema);

export default Product;
