import { Cart } from '../models/cartModel.js';
import { Product } from '../models/productModel.js';
import mongoose from 'mongoose';

export const getCart = async (req, res) => {
  try {
    const userId = req.id;
    let cart = await Cart.findOne({ userId }).populate('items.productId');
    if (!cart) {
      return res.json({ success: true, cart: { items: [], totalPrice: 0 } });
    }
    // Clean up invalid items
    cart.items = cart.items.filter((item) => item.productId); // Keep only items with valid productId
    cart.totalPrice = cart.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
    await cart.save();
    cart = await Cart.findById(cart._id).populate('items.productId'); // Repopulate after save
    return res.status(200).json({ success: true, cart });
  } catch (error) {
    console.error('Get cart error:', error, error.stack);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAllCarts = async (req, res) => {
  try {
    let carts = await Cart.find().populate('userId', 'email').populate('items.productId');
    // Clean up invalid items in all carts
    for (let cart of carts) {
      const validItems = cart.items.filter((item) => item.productId); // Keep only valid items
      if (validItems.length !== cart.items.length) {
        cart.items = validItems;
        cart.totalPrice = cart.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
        await cart.save();
      }
    }
    // Refetch carts after cleanup to ensure populated data
    carts = await Cart.find().populate('userId', 'email').populate('items.productId');
    return res.status(200).json({ success: true, carts });
  } catch (error) {
    console.error('Get all carts error:', error, error.stack);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const addToCart = async (req, res) => {
  try {
    const userId = req.id;
    const { productId } = req.body;

    // Validate productId
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID format',
      });
    }

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Find the user's cart
    let cart = await Cart.findOne({ userId });
    if (!cart) {
      cart = new Cart({
        userId,
        items: [{ productId, quantity: 1, price: product.productPrice }],
        totalPrice: product.productPrice,
      });
    } else {
      // Clean up invalid items before adding
      cart.items = cart.items.filter((item) => {
        return mongoose.Types.ObjectId.isValid(item.productId) && Product.findById(item.productId);
      });
      const itemIndex = cart.items.findIndex((item) => item.productId.toString() === productId);
      if (itemIndex > -1) {
        cart.items[itemIndex].quantity += 1;
      } else {
        cart.items.push({
          productId,
          quantity: 1,
          price: product.productPrice,
        });
      }
      cart.totalPrice = cart.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
    }
    await cart.save();
    const populatedCart = await Cart.findById(cart._id).populate('items.productId');

    return res.status(200).json({
      success: true,
      message: 'Product added to cart successfully',
      cart: populatedCart,
    });
  } catch (error) {
    console.error('Add to cart error:', error, error.stack);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateQuantity = async (req, res) => {
  try {
    const userId = req.id;
    const { productId, type } = req.body;

    // Validate productId
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID format',
      });
    }

    let cart = await Cart.findOne({ userId });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });

    const item = cart.items.find((item) => item.productId.toString() === productId);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });

    if (type === 'increase') item.quantity += 1;
    if (type === 'decrease' && item.quantity > 1) item.quantity -= 1;

    cart.totalPrice = cart.items.reduce((acc, item) => acc + item.price * item.quantity, 0);

    await cart.save();
    const populatedCart = await Cart.findById(cart._id).populate('items.productId');

    return res.status(200).json({ success: true, cart: populatedCart });
  } catch (error) {
    console.error('Update quantity error:', error, error.stack);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const removeFromCart = async (req, res) => {
  try {
    const userId = req.id;
    const { productId } = req.body;

    // Validate productId
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID format',
      });
    }

    let cart = await Cart.findOne({ userId });
    if (!cart) return res.status(404).json({
      success: false,
      message: 'Cart not found',
    });

    cart.items = cart.items.filter((item) => item.productId.toString() !== productId);
    cart.totalPrice = cart.items.reduce((acc, item) => acc + item.price * item.quantity, 0);

    await cart.save();
    const populatedCart = await Cart.findById(cart._id).populate('items.productId');

    return res.status(200).json({
      success: true,
      cart: populatedCart,
    });
  } catch (error) {
    console.error('Remove from cart error:', error, error.stack);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};