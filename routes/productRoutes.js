import express from "express";
import { 
  createProduct, 
  getProducts, 
  getProduct, 
  updateProduct, 
  deleteProduct 
} from "../controllers/productController.js";

import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Admin protected routes (before generic :id routes)
router.post("/", protect, admin, createProduct);
router.put("/:id", protect, admin, updateProduct);
router.delete("/:id", protect, admin, deleteProduct);

// Search products by keyword
router.get("/search/:keyword", async (req, res) => {
  try {
    const keyword = req.params.keyword;
    const products = await Product.find({
      name: { $regex: keyword, $options: "i" }
    });

    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Filter products by category
router.get("/category/:cat", async (req, res) => {
  try {
    const category = req.params.cat;

    const products = await Product.find({ category });

    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Sort products by price
router.get("/sort/price/:order", async (req, res) => {
  try {
    const order = req.params.order === "asc" ? 1 : -1;

    const products = await Product.find().sort({ price: order });

    res.json(products);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Public routes (at the end to avoid intercepting specific admin routes)
router.get("/", getProducts);
router.get("/:id", getProduct);

export default router;
