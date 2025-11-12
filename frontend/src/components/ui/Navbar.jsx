import { ShoppingCart } from 'lucide-react';
import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from './button';
import { useDispatch, useSelector } from 'react-redux';
import { setUser } from '@/redux/userSlice';
import { setCart, clearCart } from '@/redux/cartSlice';
import axios from 'axios';
import { toast } from 'sonner';

const Navbar = () => {
  const { user } = useSelector((store) => store.user);
  const { itemCount } = useSelector((store) => store.cart);
  const accessToken = localStorage.getItem('accessToken');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || !accessToken) {
      dispatch(clearCart());
      return;
    }

    const fetchCart = async () => {
      try {
        const response = await axios.get('http://localhost:8000/api/v1/cart/get', {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        dispatch(setCart(response.data.cart));
      } catch (err) {
        console.error('Fetch cart error:', err.response?.data, err.message);
        dispatch(clearCart());
        if (err.response?.data?.message === 'Access Token Failed') {
          dispatch(setUser(null));
          localStorage.removeItem('accessToken');
          toast.error('Session expired. Please log in again.');
          navigate('/login');
        }
      }
    };

    fetchCart();
  }, [user, accessToken, dispatch, navigate]);

  const logoutHandler = async () => {
    try {
      const res = await axios.post(
        'http://localhost:8000/api/v1/user/logout',
        {},
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      if (res.data.success) {
        dispatch(setUser(null));
        dispatch(clearCart());
        localStorage.removeItem('accessToken');
        toast.success(res.data.message);
        navigate('/login');
      }
    } catch (error) {
      console.error('Logout error:', error.response?.data, error.message);
      toast.error(error.response?.data?.message || 'Failed to log out');
    }
  };

  return (
    <header className="bg-orange-200 fixed z-[6000000] w-full border-b border-orange-100">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between py-2 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <div className="flex-shrink-0 flex justify-center lg:justify-start">
          <img src="b.png" alt="Logo" className="w-10 sm:w-12 lg:w-14 xl:w-16" />
        </div>
        {/* Navigation */}
        <nav className="flex flex-col lg:flex-row items-center gap-2 sm:gap-3 lg:gap-4 xl:gap-6 mt-2 lg:mt-0">
          <ul className="flex flex-wrap justify-center lg:justify-start gap-1.5 sm:gap-2 lg:gap-3 xl:gap-4 font-semibold text-xs sm:text-sm lg:text-base xl:text-lg text-black">
            {user && user.role === 'admin' && (
              <Link to="/admin/dashboard" className="hover:text-pink-500 transition-colors">
                <li>Dashboard</li>
              </Link>
            )}
            <Link to="/" className="hover:text-pink-500 transition-colors">
              <li>Home</li>
            </Link>
            <Link to="/Products" className="hover:text-pink-500 transition-colors">
              <li>Products</li>
            </Link>
            <Link to="/services" className="hover:text-pink-500 transition-colors">
              <li>Services</li>
            </Link>
            <Link to="/about" className="hover:text-pink-500 transition-colors">
              <li>About</li>
            </Link>
            {user && (
              <Link to={`/profile/${user._id}`} className="text-pink-500 hover:text-white">
                <li>{user.firstName}</li>
              </Link>
            )}
          </ul>
          {/* Cart and Login/Logout */}
          <div className="flex justify-center items-center gap-2 sm:gap-3 lg:gap-4 xl:gap-5">
            {user && (
              <Link to="/cart" className="relative" aria-label={`Cart with ${itemCount} items`}>
                <ShoppingCart className="hover:text-pink-500 w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 transition-colors" />
                <span className="bg-pink-500 rounded-full absolute text-white text-[10px] sm:text-xs -top-1.5 -right-3 px-1 sm:px-1.5">
                  {itemCount}
                </span>
              </Link>
            )}
            <div className="ml-2 sm:ml-3 lg:ml-4 xl:ml-5">
              {user ? (
                <Button
                  onClick={logoutHandler}
                  className="bg-pink-500 text-white text-xs sm:text-sm px-2 sm:px-3 py-1 hover:bg-pink-600 transition-colors"
                >
                  LogOut
                </Button>
              ) : (
                <Button
                  onClick={() => navigate('/login')}
                  className="bg-gradient-to-tl from-pink-500 to-orange-300 text-white text-xs sm:text-sm px-2 sm:px-3 py-1 hover:from-pink-600 hover:to-orange-400 transition-colors"
                >
                  LogIn
                </Button>
              )}
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;