// src/components/ui/ProductCard.jsx
import React from 'react';
import { Button } from './button';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import axios from 'axios';
import { toast } from 'sonner';
import { useDispatch } from 'react-redux';
import { setCart } from '@/redux/cartSlice';

const ProductCard = ({ product, loading }) => {
  const { productImg, productPrice, productName, _id } = product;
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleAddToCart = async () => {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      toast.error('Please log in to add items to cart');
      navigate('/login');
      return;
    }

    try {
      console.log('Adding to cart, productId:', _id, 'Token:', accessToken);
      const response = await axios.post(
        'http://localhost:8000/api/v1/cart/add',
        { productId: _id },
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      console.log('Add to cart response:', response.data);
      dispatch(setCart(response.data.cart));
      toast.success('Product added to cart successfully');
    } catch (err) {
      console.error('Add to cart error:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
        url: err.config?.url,
      });
      const message = err.response?.data?.message || 'Failed to add product to cart';
      toast.error(message);
      if (err.message === 'Network Error') {
        toast.error('Cannot connect to the server. Check if backend is running on port 8000.');
      }
      if (err.response?.status === 404) {
        toast.error('Cart endpoint not found. Check backend routes.');
      }
      if (err.response?.data?.message === 'Access Token Failed') {
        navigate('/login');
      }
    }
  };

  return (
    <div className="bg-white shadow-lg rounded-lg overflow-hidden h-max">
      <div className="w-full h-full aspect-square overflow-hidden">
        {loading ? (
          <Skeleton className="w-full h-full rounded-lg" />
        ) : (
          <img
            src={productImg[0]?.url || 'https://via.placeholder.com/200'}
            alt={productName}
            className="w-full h-full transition-transform duration-300 hover:scale-105 cursor-pointer"
            onClick={() => navigate(`/product/${_id}`)} // Navigate to product details
          />
        )}
      </div>
      {loading ? (
        <div className="px-2 space-y-2 my-2">
          <Skeleton className="w-[200px] h-4" />
          <Skeleton className="w-[200px] h-4" />
          <Skeleton className="w-[200px] h-8" />
        </div>
      ) : (
        <div className="px-2 space-y-1">
          <h3
            className="font-semibold h-12 line-clamp-2 cursor-pointer hover:text-purple-700"
            onClick={() => navigate(`/product/${_id}`)} // Navigate to product details
          >
            {productName}
          </h3>
          <p className="font-bold">{productPrice} DT</p>
          <Button
            className="bg-orange-200 mb-3 w-full"
            onClick={handleAddToCart}
          >
            <ShoppingCart className="mr-2 h-4 w-4" />
            Add to Cart
          </Button>
        </div>
      )}
    </div>
  );
};

export default ProductCard;