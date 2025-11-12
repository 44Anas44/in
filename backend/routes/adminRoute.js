// src/routes/adminRoute.js (example)
import express from 'express';
import { getDashboardStats } from '../controllers/adminController.js';
import { isAuthenticated, isAdmin } from '../controllers/middleware/isAuthenticated.js';

const router = express.Router();

router.get('/dashboard/stats', isAuthenticated, isAdmin, getDashboardStats);

export default router;