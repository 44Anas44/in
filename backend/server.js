import dotenv from 'dotenv';
dotenv.config();
import express, { Router } from 'express';
import connectDB from './database/db.js';
import userRoute from './routes/userRoute.js';
import cors from 'cors';
import productRoute from './routes/productRoute.js';
import cartRoute from './routes/cartRoute.js';
import orderRoute from './routes/orderRoute.js';
import categoryRouter from './routes/categoryRoute.js'; 
import brandRouter from './routes/brandRoute.js'; 
import adminRoute from './routes/adminRoute.js';

const app = express();
const PORT = process.env.PORT || 8000;

app.use(express.json());
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));

app.use('/api/v1/user', userRoute);
app.use('/api/v1/product', productRoute);
app.use('/api/v1/cart', cartRoute);
app.use('/api/v1/order', orderRoute);
app.use('/api/v1/category', categoryRouter); 
app.use('/api/v1/brand', brandRouter);
app.use('/api/v1/admin', adminRoute);
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server is listening at port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();