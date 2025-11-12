import express from 'express';
import { getProductById, addProduct, deleteProduct, getAllProducts, updateProduct } from '../controllers/productController.js';
import { isAdmin, isAuthenticated } from '../controllers/middleware/isAuthenticated.js';
import { multipleUpload } from '../controllers/middleware/multer.js';
const router = express.Router();

router.post('/add', isAuthenticated, isAdmin, multipleUpload, addProduct);
router.get('/getallproducts', getAllProducts);
router.get('/:productId', getProductById);
router.delete('/delete/:productId', isAuthenticated, isAdmin, deleteProduct);
router.put('/update/:productId', isAuthenticated, isAdmin, multipleUpload, updateProduct);

export default router;