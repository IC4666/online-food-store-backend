import express from "express";
import { protect, admin } from "../middleware/authMiddleware.js";
import { placeOrder, myOrders, allOrders, updateOrderStatus } from "../controllers/orderController.js";

const router = express.Router();

router.post("/", protect, placeOrder);
router.get("/", protect, myOrders);

// Admin
router.get("/admin/all", protect, admin, allOrders);
router.put('/:id/status', protect, admin, updateOrderStatus);

export default router;
