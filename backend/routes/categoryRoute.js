// src/routes/categoryRoute.js
import express from 'express';
import { addCategory, getAllCategories, deleteCategory } from '../controllers/categoryController.js';
import { isAuthenticated, isAdmin } from '../controllers/middleware/isAuthenticated.js';

const router = express.Router();

router.post('/add', isAuthenticated, isAdmin, addCategory);
router.get('/getall', isAuthenticated, isAdmin, getAllCategories);
router.delete('/:categoryId', isAuthenticated, isAdmin, deleteCategory);

export default router;