import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setCart, clearCart } from '@/redux/cartSlice';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ShoppingCart } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const Cart = () => {
  const { cart, itemCount } = useSelector((store) => store.cart);
  const { user } = useSelector((store) => store.user);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [userInfo, setUserInfo] = useState({
    phoneNo: user?.phoneNo || '',
    city: user?.city || '',
    adress: user?.adress || '',
    zipCode: user?.zipCode || '',
  });
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchCart = async () => {
      const accessToken = localStorage.getItem('accessToken');
      if (!accessToken) {
        toast.error('Please log in to view your cart');
        navigate('/login');
        return;
      }

      try {
        setLoading(true);
        const response = await axios.get('http://localhost:8000/api/v1/cart/get', {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        dispatch(setCart(response.data.cart));
        setLoading(false);
      } catch (err) {
        console.error('Fetch cart error:', err.response?.data, err.message);
        setError('Failed to load cart. Please try again.');
        setLoading(false);
        toast.error(err.message === 'Network Error' ? 'Cannot connect to the server.' : 'Failed to load cart');
        if (err.response?.data?.message === 'Access Token Failed') {
          navigate('/login');
        }
      }
    };
    fetchCart();
  }, [dispatch, navigate]);

  const handleQuantityUpdate = async (productId, type) => {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      toast.error('Please log in to update your cart');
      navigate('/login');
      return;
    }

    const item = cart?.items?.find((item) => item.productId._id === productId);
    if (!item) {
      toast.error('Item not found in cart');
      return;
    }

    if (type === 'decrease' && item.quantity === 1) {
      await handleRemoveItem(productId);
      return;
    }

    try {
      const response = await axios.put(
        'http://localhost:8000/api/v1/cart/update',
        { productId, type },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      dispatch(setCart(response.data.cart));
      toast.success('Cart updated successfully');
    } catch (err) {
      console.error('Update quantity error:', err.response?.data, err.message);
      toast.error(err.message === 'Network Error' ? 'Cannot connect to the server.' : 'Failed to update quantity');
      if (err.response?.data?.message === 'Access Token Failed') {
        navigate('/login');
      }
    }
  };

  const handleRemoveItem = async (productId) => {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      toast.error('Please log in to update your cart');
      navigate('/login');
      return;
    }

    try {
      const response = await axios.delete('http://localhost:8000/api/v1/cart/remove', {
        headers: { Authorization: `Bearer ${accessToken}` },
        data: { productId },
      });
      dispatch(setCart(response.data.cart));
      toast.success('Item removed from cart');
    } catch (err) {
      console.error('Remove item error:', err.response?.data, err.message);
      toast.error(err.message === 'Network Error' ? 'Cannot connect to the server.' : 'Failed to remove item');
      if (err.response?.data?.message === 'Access Token Failed') {
        navigate('/login');
      }
    }
  };

  const handleCheckout = () => {
    if (!cart || cart.items.length === 0) {
      toast.error('Cart is empty');
      return;
    }
    setIsCheckoutOpen(true);
  };

  const handleUserInfoChange = (e) => {
    setUserInfo({ ...userInfo, [e.target.name]: e.target.value });
  };

  const handleConfirmOrder = async () => {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      toast.error('Please log in to confirm order');
      navigate('/login');
      return;
    }

    try {
      const response = await axios.post(
        'http://localhost:8000/api/v1/order/create',
        { userInfo },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (response.data.success) {
        dispatch(clearCart());
        setIsCheckoutOpen(false);
        toast.success('Order placed successfully');
        navigate('/profile/' + user._id);
      }
    } catch (err) {
      console.error('Confirm order error:', err.response?.data, err.message);
      toast.error(err.response?.data?.message || 'Failed to place order');
      if (err.response?.data?.message === 'Access Token Failed') {
        navigate('/login');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-pink-500 px-4">
        <p className="text-base sm:text-lg">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-pink-500 px-4">
        <p className="text-red-500 text-base sm:text-lg">{error}</p>
      </div>
    );
  }

  const totalWithShipping = cart ? cart.totalPrice + 7 : 0;

  return (
    <div className="min-h-screen pt-45 lg:pt-35 bg-pink-500 px-4 sm:px-6 lg:px-8 pb-35">
      <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6">Your Cart</h1>
      {(!cart || cart.items.length === 0) ? (
        <p className="text-base sm:text-lg text-gray-500 text-center">Your cart is empty.</p>
      ) : (
        <div className="space-y-4">
          {cart.items.map((item) => (
            <div
              key={item.productId._id}
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b py-4 bg-white rounded-lg shadow-md p-4"
            >
              <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
                <img
                  src={item.productId.productImg?.[0]?.url || 'https://via.placeholder.com/100'}
                  alt={item.productId.productName}
                  className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded"
                />
                <div className="text-center sm:text-left">
                  <h2 className="text-base sm:text-lg font-semibold">{item.productId.productName}</h2>
                  <p className="text-gray-600 text-sm sm:text-base">Price: {item.price.toFixed(2)} DT</p>
                  <p className="text-gray-600 text-sm sm:text-base">Subtotal: {(item.price * item.quantity).toFixed(2)} DT</p>
                </div>
              </div>
              <div className="flex items-center justify-center sm:justify-end space-x-2 sm:space-x-4 mt-4 sm:mt-0">
                <div className="flex items-center space-x-2">
                  <Button
                    onClick={() => handleQuantityUpdate(item.productId._id, 'decrease')}
                    className="px-3 py-1 sm:px-4 sm:py-2 bg-gray-200 rounded hover:bg-gray-300 text-sm sm:text-base"
                  >
                    -
                  </Button>
                  <span className="text-sm sm:text-base">{item.quantity}</span>
                  <Button
                    onClick={() => handleQuantityUpdate(item.productId._id, 'increase')}
                    className="px-3 py-1 sm:px-4 sm:py-2 bg-gray-200 rounded hover:bg-gray-300 text-sm sm:text-base"
                  >
                    +
                  </Button>
                </div>
                <Button
                  onClick={() => handleRemoveItem(item.productId._id)}
                  className="text-red-500 hover:text-red-700 bg-transparent text-sm sm:text-base"
                >
                  Remove
                </Button>
              </div>
            </div>
          ))}
          <div className="mt-6 text-right">
            <h2 className="text-lg sm:text-xl font-semibold">Total: {cart.totalPrice.toFixed(2)} DT</h2>
            <h2 className="text-lg sm:text-xl font-semibold">Shipping Fee: 7.00 DT</h2>
            <h2 className="text-lg sm:text-xl font-semibold">Grand Total: {totalWithShipping.toFixed(2)} DT</h2>
            <Button
              onClick={handleCheckout}
              className="mt-4 px-4 py-2 sm:px-6 sm:py-3 bg-orange-200 text-white rounded hover:bg-orange-300 text-sm sm:text-base"
            >
              <ShoppingCart className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
              Proceed to Checkout
            </Button>
          </div>
        </div>
      )}

      <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
        <DialogContent 
          className="w-full max-w-md sm:max-w-lg p-4 sm:p-6 mt-8 md:mt-0 z-[4000000] flex flex-col"
          // Flex column to ensure content stretches; mt-8 for <md devices; z-[1000] for footer
        >
          <DialogHeader>
            <DialogTitle className="text-lg  sm:text-xl">Checkout</DialogTitle>
            <DialogDescription className="text-sm sm:text-base">
              Please review your order and provide delivery information to complete your purchase.
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 space-y-4 overflow-y-auto">
            {/* flex-1 ensures the div takes all available height; overflow-y-auto for scrollability */}
            <div>
              <h3 className="font-semibold text-base sm:text-lg">Order Summary</h3>
              <p className="text-sm sm:text-base">Subtotal: {cart?.totalPrice.toFixed(2)} DT</p>
              <p className="text-sm sm:text-base">Shipping Fee: 7.00 DT</p>
              <p className="font-bold text-sm sm:text-base">Grand Total: {totalWithShipping.toFixed(2)} DT</p>
            </div>
            <div>
              <h3 className="font-semibold text-base sm:text-lg">Delivery Information</h3>
              <div className="space-y-3">
                <div>
                  <Label htmlFor="phoneNo" className="text-sm sm:text-base">Phone Number</Label>
                  <Input
                    id="phoneNo"
                    name="phoneNo"
                    value={userInfo.phoneNo}
                    onChange={handleUserInfoChange}
                    placeholder="Phone Number"
                    className="text-sm sm:text-base"
                  />
                </div>
                <div>
                  <Label htmlFor="adress" className="text-sm sm:text-base">Address</Label>
                  <Input
                    id="adress"
                    name="adress"
                    value={userInfo.adress}
                    onChange={handleUserInfoChange}
                    placeholder="Address"
                    className="text-sm sm:text-base"
                  />
                </div>
                <div>
                  <Label htmlFor="city" className="text-sm sm:text-base">City</Label>
                  <Input
                    id="city"
                    name="city"
                    value={userInfo.city}
                    onChange={handleUserInfoChange}
                    placeholder="City"
                    className="text-sm sm:text-base"
                  />
                </div>
                <div>
                  <Label htmlFor="zipCode" className="text-sm sm:text-base">Zip Code</Label>
                  <Input
                    id="zipCode"
                    name="zipCode"
                    value={userInfo.zipCode}
                    onChange={handleUserInfoChange}
                    placeholder="Zip Code"
                    className="text-sm sm:text-base"
                  />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter className="flex flex-col sm:flex-row sm:space-x-4 space-y-2 sm:space-y-0 mt-4">
            <Button
              variant="outline"
              onClick={() => setIsCheckoutOpen(false)}
              className="w-full sm:w-auto text-sm sm:text-base"
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmOrder}
              className="w-full sm:w-auto text-sm sm:text-base"
            >
              Confirm Order
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
    
  );
};

export default Cart;