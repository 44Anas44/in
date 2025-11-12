import mongoose from 'mongoose';
import { Product } from '../models/productModel.js';
import { Category } from '../models/categoryModel.js';
import { Brand } from '../models/brandModel.js';
import { Cart } from '../models/cartModel.js'; // Import Cart model for cleanup
import cloudinary from '../utils/cloudinary.js';
import getDataUri from '../utils/dataUri.js';

const getParentCategories = async (categoryId) => {
  const categories = [];
  let currentCategory = await Category.findById(categoryId);
  while (currentCategory && currentCategory.parent) {
    categories.push(currentCategory.parent);
    currentCategory = await Category.findById(currentCategory.parent);
  }
  return categories;
};

export const addProduct = async (req, res) => {
  try {
    const { productName, productDesc, productPrice, categories, brand } = req.body;
    const userId = req.id;

    // Validate required fields
    if (!productName || !productDesc || !productPrice || !categories || !brand) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }
    if (!req.id) {
      return res.status(401).json({ success: false, message: 'User authentication required' });
    }

    // Parse and validate categories
    let categoryIds;
    try {
      categoryIds = JSON.parse(categories);
    } catch (parseError) {
      return res.status(400).json({ success: false, message: 'Invalid categories format' });
    }
    if (!Array.isArray(categoryIds) || categoryIds.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one category is required' });
    }

    // Validate category IDs
    for (const catId of categoryIds) {
      if (!mongoose.Types.ObjectId.isValid(catId)) {
        return res.status(400).json({ success: false, message: `Invalid category ID: ${catId}` });
      }
    }
    const validCategories = await Category.find({ _id: { $in: categoryIds } });
    if (validCategories.length !== categoryIds.length) {
      return res.status(400).json({ success: false, message: 'Invalid category IDs' });
    }

    // Add parent categories
    let allCategoryIds = [...categoryIds];
    for (const catId of categoryIds) {
      const parents = await getParentCategories(catId);
      allCategoryIds = [...allCategoryIds, ...parents];
    }
    allCategoryIds = [...new Set(allCategoryIds)];
    if (allCategoryIds.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one valid category is required' });
    }

    // Validate brand
    if (!mongoose.Types.ObjectId.isValid(brand)) {
      return res.status(400).json({ success: false, message: 'Invalid brand ID format' });
    }
    const validBrand = await Brand.findById(brand);
    if (!validBrand) {
      return res.status(400).json({ success: false, message: 'Invalid brand ID' });
    }

    // Handle image uploads
    let productImg = [];
    if (req.files && req.files.length > 0) {
      for (let file of req.files) {
        try {
          const fileUri = getDataUri(file);
          const result = await cloudinary.uploader.upload(fileUri, { folder: 'products' });
          productImg.push({
            url: result.secure_url,
            public_id: result.public_id,
          });
        } catch (uploadError) {
          console.error('Cloudinary upload error:', uploadError);
          return res.status(500).json({ success: false, message: 'Failed to upload image' });
        }
      }
    }

    // Create product
    const newProduct = await Product.create({
      userId,
      productName,
      productDesc,
      productPrice: Number(productPrice),
      categories: allCategoryIds,
      brand,
      productImg,
    });

    return res.status(200).json({
      success: true,
      message: 'Product Added',
      product: newProduct,
    });
  } catch (error) {
    console.error('Add product error:', error, error.stack);
    return res.status(500).json({
      success: false,
      message: error.message,
      stack: error.stack,
    });
  }
};

export const getProductById = async (req, res) => {
  try {
    const { productId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ success: false, message: 'Invalid product ID format' });
    }
    const product = await Product.findById(productId).populate('categories').populate('brand');
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }
    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error('Get product error:', error, error.stack);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAllProducts = async (_, res) => {
  try {
    const products = await Product.find().populate('categories').populate('brand');
    if (!products) {
      return res.status(404).json({
        success: false,
        message: 'No products',
        products: [],
      });
    }
    return res.status(200).json({
      success: true,
      products,
    });
  } catch (error) {
    console.error('Get all products error:', error, error.stack);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ success: false, message: 'Invalid product ID format' });
    }
    const product = await Product.findById(productId); // Fixed: Replaced findByValidatedId with findById
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }
    if (product.productImg && product.productImg.length > 0) {
      for (let img of product.productImg) {
        await cloudinary.uploader.destroy(img.public_id);
      }
    }
    // Clean up carts referencing this product
    await Cart.updateMany(
      { 'items.productId': productId },
      { $pull: { items: { productId } } }
    );
    // Recalculate totalPrice for affected carts
    const affectedCarts = await Cart.find({}); // Fetch all carts to ensure recalculation
    for (let cart of affectedCarts) {
      cart.totalPrice = cart.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
      await cart.save();
    }
    await Product.findByIdAndDelete(productId);
    return res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    console.error('Delete product error:', error, error.stack);
    return res.status(500).json({
      success: false,
      message: error.message,
      stack: error.stack,
    });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ success: false, message: 'Invalid product ID format' });
    }
    const { productName, productDesc, productPrice, categories, brand, existingImages } = req.body;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Parse and validate categories
    let allCategoryIds = [];
    if (categories) {
      const categoryIds = JSON.parse(categories);
      const validCategories = await Category.find({ _id: { $in: categoryIds } });
      if (validCategories.length !== categoryIds.length) {
        return res.status(400).json({ success: false, message: 'Invalid category IDs' });
      }
      allCategoryIds = [...categoryIds];
      for (const catId of categoryIds) {
        const parents = await getParentCategories(catId);
        allCategoryIds = [...allCategoryIds, ...parents];
      }
      allCategoryIds = [...new Set(allCategoryIds)];
    } else {
      allCategoryIds = product.categories;
    }

    // Validate brand
    if (brand) {
      if (!mongoose.Types.ObjectId.isValid(brand)) {
        return res.status(400).json({ success: false, message: 'Invalid brand ID format' });
      }
      const validBrand = await Brand.findById(brand);
      if (!validBrand) {
        return res.status(400).json({ success: false, message: 'Invalid brand ID' });
      }
    }

    let updatedImages = [];
    if (existingImages) {
      const keepIds = JSON.parse(existingImages);
      updatedImages = product.productImg.filter((img) => keepIds.includes(img.public_id));
      const removedImages = product.productImg.filter((img) => !keepIds.includes(img.public_id));
      for (let img of removedImages) {
        await cloudinary.uploader.destroy(img.public_id);
      }
    } else {
      updatedImages = product.productImg;
    }

    if (req.files && req.files.length > 0) {
      for (let file of req.files) {
        const fileUri = getDataUri(file);
        const result = await cloudinary.uploader.upload(fileUri, { folder: 'products' });
        updatedImages.push({
          url: result.secure_url,
          public_id: result.public_id,
        });
      }
    }

    product.productName = productName || product.productName;
    product.productDesc = productDesc || product.productDesc;
    product.productPrice = productPrice || product.productPrice;
    product.categories = allCategoryIds;
    product.brand = brand || product.brand;
    product.productImg = updatedImages;

    await product.save();

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      product,
    });
  } catch (error) {
    console.error('Update product error:', error, error.stack);
    return res.status(500).json({
      success: false,
      message: error.message,
      stack: error.stack,
    });
  }
};