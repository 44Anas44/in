import express from 'express';
import { deleteOrder,updateOrderStatus,getAllOrders,createOrder, getUserOrders } from '../controllers/orderController.js';
import { isAdmin,isAuthenticated } from '../controllers/middleware/isAuthenticated.js';

const router = express.Router();

router.post('/create', isAuthenticated, createOrder);
router.get('/get', isAuthenticated, getUserOrders);
router.get('/all', isAuthenticated, isAdmin, getAllOrders);
router.put('/:orderId/status', isAuthenticated, isAdmin, updateOrderStatus);
router.delete('/:orderId', isAuthenticated, isAdmin, deleteOrder);

export default router;
