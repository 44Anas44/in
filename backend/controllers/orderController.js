// src/controllers/orderController.js (Updated)
import {Order} from '../models/orderModel.js';
import {Cart} from '../models/cartModel.js';
import sendEmail from '../utils/sendEmail.js';

export const createOrder = async (req, res) => {
  console.log('POST /api/v1/order/create:', req.body, req.headers.authorization);
  try {
    const userId = req.id;
    const { userInfo } = req.body;

    const cart = await Cart.findOne({ userId }).populate('items.productId');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    const order = new Order({
      userId,
      items: cart.items.map(item => ({
        productId: item.productId._id,
        productName: item.productId.productName,
        quantity: item.quantity,
        price: item.price,
      })),
      totalPrice: cart.totalPrice,
      shippingFee: 7,
      userInfo,
      status: 'pending', // Default status
    });

    await order.save();

    const user = req.user;
    const itemsText = cart.items
      .map(item => `${item.productId.productName} (Qty: ${item.quantity}, Price: ${item.price} DT)`)
      .join('\n');
    const emailText = `Dear ${user.firstName},\n\nYou commanded:\n${itemsText}\n\nTotal: ${cart.totalPrice} DT\nShipping Fee: 7 DT\nGrand Total: ${cart.totalPrice + 7} DT\n\nDelivery Info:\nPhone: ${userInfo.phoneNo}\nAddress: ${userInfo.adress}, ${userInfo.city}, ${userInfo.zipCode}\n\nThank you for your order!`;
    await sendEmail(user.email, 'Your BMS Order Confirmation', emailText);

    await Cart.findOneAndDelete({ userId });

    res.status(201).json({ success: true, message: 'Order placed successfully', order });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getUserOrders = async (req, res) => {
  console.log('GET /api/v1/order/get', req.id);
  try {
    const userId = req.id;
    const orders = await Order.find({ userId }).populate('items.productId').sort({ createdAt: -1 });
    res.status(200).json({ success: true, orders });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate('userId', 'email firstName lastName').populate('items.productId').sort({ createdAt: -1 });
    res.status(200).json({ success: true, orders });
  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    order.status = status;
    await order.save();
    res.status(200).json({ success: true, order });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    await Order.findByIdAndDelete(orderId);
    res.status(200).json({ success: true, message: 'Order deleted' });
  } catch (error) {
    console.error('Delete order error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};