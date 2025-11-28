import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import userRoutes from "./routes/userRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());


app.get("/", (req, res) => res.send("___API is running fine..."));

// Static folder for uploaded images
app.use('/uploads', express.static('uploads'));

// User routes: register, login, get user profile
app.use("/api/users", userRoutes);

// Product routes: get products, create/update/delete (admin-protected)
app.use("/api/products", productRoutes);

// Cart routes: manage shopping cart
app.use("/api/cart", cartRoutes);

// Order routes: create order, get orders
app.use("/api/orders", orderRoutes);

// Analytics routes: get sales analytics
app.use("/api/analytics", analyticsRoutes);


// Error handling middleware
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`___Server running on port ${PORT}`));
