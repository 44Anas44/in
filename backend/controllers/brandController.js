// src/controllers/brandController.js
import { Brand } from '../models/brandModel.js';
import { Product } from '../models/productModel.js';

export const addBrand = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Brand name is required' });
    }
    const brand = new Brand({ name });
    await brand.save();
    res.status(201).json({ success: true, message: 'Brand added', brand });
  } catch (error) {
    console.error('Add brand error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllBrands = async (req, res) => {
  try {
    const brands = await Brand.find();
    res.status(200).json({ success: true, brands });
  } catch (error) {
    console.error('Get brands error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteBrand = async (req, res) => {
  try {
    const { brandId } = req.params;
    const brand = await Brand.findById(brandId);
    if (!brand) {
      return res.status(404).json({ success: false, message: 'Brand not found' });
    }
    // Check if brand is used by products
    const products = await Product.find({ brand: brandId });
    if (products.length > 0) {
      return res.status(400).json({ success: false, message: 'Cannot delete brand used by products' });
    }
    await Brand.findByIdAndDelete(brandId);
    res.status(200).json({ success: true, message: 'Brand deleted' });
  } catch (error) {
    console.error('Delete brand error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};