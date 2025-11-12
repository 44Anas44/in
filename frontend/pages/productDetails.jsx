import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { useDispatch } from 'react-redux';
import { setCart } from '@/redux/cartSlice';
import { Button } from '@/components/ui/button';
import { ShoppingCart, Plus, Minus } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import Navbar from '@/components/ui/navBar';
import Footer from '@/components/ui/Footer';

const ProductDetails = () => {
  const { productId } = useParams(); // Get productId from URL
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(null); // State for active main image

  // Fetch product details
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`http://localhost:8000/api/v1/product/${productId}`);
        if (!response.data.success) {
          throw new Error(response.data.message);
        }
        setProduct(response.data.product);
        setActiveImage(response.data.product.productImg[0]?.url || 'https://via.placeholder.com/400');
        setLoading(false);
      } catch (err) {
        console.error('Fetch product error:', err.response?.data, err.message, err.stack);
        setError(err.response?.data?.message || 'Failed to load product details');
        toast.error(err.response?.data?.message || 'Failed to load product details');
        setLoading(false);
      }
    };
    fetchProduct();
  }, [productId]);

  // Handle Add to Cart
  const handleAddToCart = async () => {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      toast.error('Please log in to add items to cart');
      navigate('/login');
      return;
    }

    try {
      const response = await axios.post(
        'http://localhost:8000/api/v1/cart/add',
        { productId, quantity },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      dispatch(setCart(response.data.cart));
      toast.success('Product added to cart successfully');
    } catch (err) {
      console.error('Add to cart error:', err.response?.data, err.message, err.stack);
      toast.error(err.response?.data?.message || 'Failed to add product to cart');
      if (err.response?.data?.message === 'Access Token Failed') {
        navigate('/login');
      }
    }
  };

  // Handle Order Now
  const handleOrderNow = async () => {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      toast.error('Please log in to place an order');
      navigate('/login');
      return;
    }

    try {
      await axios.post(
        'http://localhost:8000/api/v1/cart/add',
        { productId, quantity },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      navigate('/cart');
    } catch (err) {
      console.error('Order now error:', err.response?.data, err.message, err.stack);
      toast.error(err.response?.data?.message || 'Failed to proceed to order');
      if (err.response?.data?.message === 'Access Token Failed') {
        navigate('/login');
      }
    }
  };

  // Handle quantity change
  const handleQuantityChange = (type) => {
    if (type === 'increase') {
      setQuantity(prev => prev + 1);
    } else if (type === 'decrease' && quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  // Handle image switch
  const handleImageClick = (imageUrl) => {
    setActiveImage(imageUrl);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-pink-500">
        <Skeleton className="w-full max-w-4xl h-96 rounded-lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-pink-500">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-pink-500">
        <p className="text-lg text-gray-500">Product not found.</p>
      </div>
    );
  }

  return (
    <>
      <div className="pt-25 flex justify-center items-center min-h-screen bg-pink-500 px-4">
        <div className="bg-white rounded-lg shadow-lg p-6 md:flex md:gap-8 w-full max-w-7xl">
          {/* Product Images */}
          <div className="md:w-1/2">
            <div className="relative w-full h-[40rem] md:h-[32rem] overflow-hidden rounded-lg">
              <img
                src={activeImage}
                alt={product.productName}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex gap-2 mt-4 overflow-x-auto">
              {product.productImg.map((img, index) => (
                <img
                  key={index}
                  src={img.url}
                  alt={`${product.productName} ${index + 1}`}
                  className={`w-20 h-20 object-contain rounded cursor-pointer hover:opacity-80 transition-opacity ${
                    activeImage === img.url ? 'ring-3 ring-purple-700 opacity-100' : 'opacity-60'
                  }`}
                  onClick={() => handleImageClick(img.url)}
                />
              ))}
            </div>
          </div>

          {/* Product Details */}
          <div className="md:w-1/2 mt-6 md:mt-0">
            <h1 className="text-3xl font-bold text-gray-800">{product.productName}</h1>
            <p className="text-lg text-gray-600 mt-2">{product.productDesc}</p>
            <p className="text-2xl font-semibold text-purple-700 mt-4">{product.productPrice.toFixed(2)} DT</p>
            <p className="text-gray-600 mt-2">
              Category: {product.categories?.map(cat => cat.name).join(', ') || 'No categories'}
            </p>
            <p className="text-gray-600">Brand: {product.brand?.name || 'Unknown Brand'}</p>

            {/* Quantity Selector */}
            <div className="flex items-center mt-4">
              <Button
                onClick={() => handleQuantityChange('decrease')}
                className="px-3 py-1 bg-gray-200 text-gray-800 rounded-l hover:bg-gray-300"
                disabled={quantity === 1}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="px-4 py-2 bg-gray-100 text-gray-800">{quantity}</span>
              <Button
                onClick={() => handleQuantityChange('increase')}
                className="px-3 py-1 bg-gray-200 text-gray-800 rounded-r hover:bg-gray-300"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 mt-6">
              <Button
                onClick={handleAddToCart}
                className="flex-1 bg-orange-200 text-white py-3 rounded-lg hover:bg-orange-300 transition-colors"
              >
                <ShoppingCart className="mr-2 h-4 w-4" />
                Add to Cart
              </Button>
              <Button
                onClick={handleOrderNow}
                className="flex-1 bg-pink-600 text-white py-3 rounded-lg hover:bg-pink-700 transition-colors"
              >
                Order Now
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductDetails;