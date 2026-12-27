
import "dotenv/config";
import dns from "node:dns";
import mongoose from "mongoose";

import { PRODUCTS } from "../src/data/products.ts";
import Product from "./models/Product.js";

// Use the DNS resolvers that worked on your laptop.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

async function seedProducts() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from .env");
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected successfully!");

    const operations = PRODUCTS.map((product) => ({
      updateOne: {
        filter: { id: product.id },
        update: { $set: product },
        upsert: true,
      },
    }));

    const result = await Product.bulkWrite(operations);

    console.log("Product migration completed!");
    console.log("Products in source:", PRODUCTS.length);
    console.log("New products inserted:", result.upsertedCount);
    console.log("Existing products updated:", result.modifiedCount);
    console.log("Existing products matched:", result.matchedCount);
  } catch (error) {
    console.error("Product migration failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedProducts();
