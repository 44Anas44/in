import express from 'express';
import { isAuthenticated,isAdmin } from '../controllers/middleware/isAuthenticated.js'
import { getAllCarts,getCart, addToCart, updateQuantity, removeFromCart } from '../controllers/cartController.js';

const router = express.Router();

router.get('/get', isAuthenticated, getCart);
router.post('/add', isAuthenticated, addToCart);
router.put('/update', isAuthenticated, updateQuantity);
router.delete('/remove', isAuthenticated, removeFromCart);
router.get('/all', isAuthenticated, isAdmin, getAllCarts);

export default router;