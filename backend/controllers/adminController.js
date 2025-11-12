// src/controllers/adminController.js
import { Order } from '../models/orderModel.js'; // Provide if missing: { items: [{productId, quantity, price}], totalPrice, createdAt, userId }
import { Cart } from '../models/cartModel.js';
import { Product } from '../models/productModel.js';
import { User } from '../models/userModel.js';
import { Brand } from '../models/brandModel.js';
import { Category } from '../models/categoryModel.js';

export const getDashboardStats = async (req, res) => {
  try {
    // Quick Stats
    const totalUsers = await User.countDocuments();
    const totalOrders = await Order.countDocuments();
    const monthlyOrders = await Order.aggregate([
      { $match: { createdAt: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) } } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalPrice' } } },
    ]);
    const monthlyRevenue = monthlyOrders[0]?.totalRevenue || 0;
    const avgOrderValue = totalOrders > 0 ? monthlyRevenue / totalOrders : 0;

    // Most Ordered Products (top 5 by quantity)
    const topOrderedProducts = await Order.aggregate([
      { $unwind: '$items' },
      { $group: { _id: '$items.productId', totalQuantity: { $sum: '$items.quantity' } } },
      { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } },
      { $unwind: '$product' },
      { $sort: { totalQuantity: -1 } },
      { $limit: 5 },
      { $project: { productName: '$product.productName', totalQuantity: 1 } },
    ]);

    // Most Added to Cart (top 5 by quantity in carts)
    const topCartProducts = await Cart.aggregate([
      { $unwind: '$items' },
      { $group: { _id: '$items.productId', addCount: { $sum: '$items.quantity' } } },
      { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } },
      { $unwind: '$product' },
      { $sort: { addCount: -1 } },
      { $limit: 5 },
      { $project: { productName: '$product.productName', addCount: 1 } },
    ]);

    // Monthly Sales (last 6 months revenue)
    const monthlySales = await Order.aggregate([
      { $match: { createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)) } } },
      { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, revenue: { $sum: '$totalPrice' } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $project: { month: { $concat: [{ $toString: '$_id.month' }, '/', { $toString: '$_id.year' }] }, revenue: 1 } },
    ]);

    // Top Brands by Sales (top 5 revenue)
    const topBrands = await Order.aggregate([
      { $unwind: '$items' },
      { $lookup: { from: 'products', localField: 'items.productId', foreignField: '_id', as: 'product' } },
      { $unwind: '$product' },
      { $group: { _id: '$product.brand', totalRevenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } } } },
      { $lookup: { from: 'brands', localField: '_id', foreignField: '_id', as: 'brand' } },
      { $unwind: '$brand' },
      { $sort: { totalRevenue: -1 } },
      { $limit: 5 },
      { $project: { brandName: '$brand.name', totalRevenue: 1 } },
    ]);

    // Top Categories by Sales (top 5 revenue)
    const topCategories = await Order.aggregate([
      { $unwind: '$items' },
      { $lookup: { from: 'products', localField: 'items.productId', foreignField: '_id', as: 'product' } },
      { $unwind: '$product' },
      { $unwind: '$product.categories' },
      { $group: { _id: '$product.categories', totalRevenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } } } },
      { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'category' } },
      { $unwind: '$category' },
      { $sort: { totalRevenue: -1 } },
      { $limit: 5 },
      { $project: { categoryName: '$category.name', totalRevenue: 1 } },
    ]);

    // User Growth (last 6 months new users)
    const userGrowth = await User.aggregate([
      { $match: { createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)) } } },
      { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, newUsers: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $project: { month: { $concat: [{ $toString: '$_id.month' }, '/', { $toString: '$_id.year' }] }, newUsers: 1 } },
    ]);

    res.status(200).json({
      success: true,
      stats: { totalUsers, totalOrders, monthlyRevenue, avgOrderValue },
      topOrderedProducts,
      topCartProducts,
      monthlySales,
      topBrands,
      topCategories,
      userGrowth,
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};