// src/routes/brandRoute.js
import express from 'express';
import { addBrand, getAllBrands, deleteBrand } from '../controllers/brandController.js';
import { isAuthenticated, isAdmin } from '../controllers/middleware/isAuthenticated.js';

const router = express.Router();

router.post('/add', isAuthenticated, isAdmin, addBrand);
router.get('/getall', isAuthenticated, isAdmin, getAllBrands);
router.delete('/:brandId', isAuthenticated, isAdmin, deleteBrand);

export default router;