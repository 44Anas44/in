// src/controllers/categoryController.js
import { Category } from '../models/categoryModel.js';
import { Product } from '../models/productModel.js';

export const addCategory = async (req, res) => {
  try {
    const { name, parentId } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }
    if (parentId) {
      const parent = await Category.findById(parentId);
      if (!parent) {
        return res.status(404).json({ success: false, message: 'Parent category not found' });
      }
    }
    const category = new Category({ name, parent: parentId || null });
    await category.save();
    res.status(201).json({ success: true, message: 'Category added', category });
  } catch (error) {
    console.error('Add category error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find().populate('parent');
    res.status(200).json({ success: true, categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    // Check if category is used by products
    const products = await Product.find({ categories: categoryId });
    if (products.length > 0) {
      return res.status(400).json({ success: false, message: 'Cannot delete category used by products' });
    }
    // Check if category is a parent
    const subcategories = await Category.find({ parent: categoryId });
    if (subcategories.length > 0) {
      return res.status(400).json({ success: false, message: 'Cannot delete category with subcategories' });
    }
    await Category.findByIdAndDelete(categoryId);
    res.status(200).json({ success: true, message: 'Category deleted' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};