import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

// Place order
export const placeOrder = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Your cart is empty" });
    }

    // Calculate total
    let totalPrice = 0;
    cart.items.forEach(item => {
      totalPrice += item.product.price * item.quantity;
    });

    // Update stock for each product
    for (const item of cart.items) {
      const product = await Product.findById(item.product._id);
      if (product.stock < item.quantity) {
        return res.status(400).json({ message: "Not enough stock for " + product.name });
      }
      product.stock -= item.quantity;
      await product.save();
    }

    // Create order
    const order = await Order.create({
      user: req.user._id,
      items: cart.items,
      totalPrice
    });

    // Clear cart
    cart.items = [];
    await cart.save();

    res.status(201).json(order);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// User order history with sorting
export const myOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate('items.product')
      .populate('user', 'name email');

    res.json(orders);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// Admin: All orders with aggregation + lookup
export const allOrders = async (req, res) => {
  try {
    // Use populate so items.product has product docs available for the frontend
    const results = await Order.find()
      .sort({ createdAt: -1 })
      .populate('items.product')
      .populate('user', 'name email');

    // Normalize shape: put user info under `user` (frontend expects `user`)
    const normalized = results.map(r => ({
      _id: r._id,
      items: r.items,
      totalPrice: r.totalPrice,
      total: r.totalPrice,
      status: r.status,
      createdAt: r.createdAt,
      user: r.user
    }));

    res.json(normalized);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// Admin: update order status
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Map frontend status labels to backend enum values
    const map = {
      Pending: 'pending',
      Processing: 'confirmed',
      Shipped: 'packed',
      Completed: 'delivered',
      Delivered: 'delivered',
      Confirmed: 'confirmed',
      Packed: 'packed'
    };

    const backendStatus = map[status] || (typeof status === 'string' ? status.toLowerCase() : status);

    const allowed = ["pending", "confirmed", "packed", "delivered"];
    if (!allowed.includes(backendStatus)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const order = await Order.findByIdAndUpdate(id, { status: backendStatus }, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    res.json({ message: 'Status updated', order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
