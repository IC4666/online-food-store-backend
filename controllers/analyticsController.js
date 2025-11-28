import Order from "../models/Order.js";
import User from "../models/User.js";
import Product from "../models/Product.js";

export const getAnalytics = async (req, res) => {
  try {
    // Total orders and revenue
    const orderAgg = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: "$totalPrice" }
        }
      }
    ]);

    const totalOrders = orderAgg[0]?.totalOrders || 0;
    const totalRevenue = orderAgg[0]?.totalRevenue || 0;

    // Best selling products (top 5)
    const bestSelling = await Order.aggregate([
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.product",
          totalSold: { $sum: "$items.quantity" }
        }
      },
      { $sort: { totalSold: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "product"
        }
      },
      { $unwind: { path: "$product", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 1,
          totalSold: 1,
          "product.name": 1,
          "product.image": 1
        }
      }
    ]);

    // Counts for users and products
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();

    res.json({
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue,
      bestSelling
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
