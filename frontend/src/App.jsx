// src/App.jsx
import React from 'react';
import { Button } from './components/ui/button';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Navbar from './components/ui/navBar';
import Login from '../pages/Login';
import Signup from '../pages/Signup';
import Home from '../pages/Home';
import Verify from '../pages/Verify';
import VerifyEmail from '../pages/VerifyEmail';
import Footer from './components/ui/Footer';
import Profile from '../pages/Profile';
import Products from '../pages/Products';
import Cart from '../pages/Cart';
import ProductDetails from '../pages/productDetails';
import AdminLayout from '../pages/Admin/AdminLayout';
import AdminProducts from '../pages/Admin/AdminProducts';
import AdminUsers from '../pages/Admin/AdminUsers';
import AdminOrders from '../pages/Admin/AdminOrders';
import AdminCarts from '../pages/Admin/AdminCart';
import AdminBrands from '../pages/Admin/AdminBrands';
import AdminCategories from '../pages/Admin/AdminCategories';
import AdminDashboard from '../pages/Admin/AdminDashboard';
import ErrorPage from '../pages/errorPage'; 
import AboutUs from '../pages/aboutUs'; 
import Services from '../pages/Services';
import CategoryMenu from './components/ui/CategoryMenu';
import ConfirmOTP from '../pages/ConfirmOtp';
import ChangePassword from '../pages/ChangePassword';
import ForgotPassword from '../pages/forgotPassword';
const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <>
        <Navbar />
        <CategoryMenu />
        <Home />
        <Footer />
      </>
    ),
    errorElement: <>
        <Navbar />
        <ErrorPage />
        <Footer />
      </>, // Catch errors for all routes
  },
  {
    path: '/signup',
    element: (
      <>
        <Navbar />
        <CategoryMenu />
        <Signup />
        <Footer />
      </>
    ),
    errorElement: <>
        <Navbar />
        <CategoryMenu />
        <ErrorPage />
        <Footer />
      </>,
  },
  {
    path: '/verify',
    element: (
      <>
        <Navbar />
        <CategoryMenu />
        <Verify />
        <Footer />
      </>
    ),
    errorElement: <>
        <Navbar />
        <CategoryMenu />
        <ErrorPage />
        <Footer />
      </>,
  },
  {
    path: '/verify/:token',
    element: (
      <>
        <Navbar />
        <CategoryMenu />
        <VerifyEmail />
        <Footer />
      </>
    ),
    errorElement: <>
        <Navbar />
        <CategoryMenu />
        <ErrorPage />
        <Footer />
      </>,
  },
  {
    path: '/profile/:userId',
    element: (
      <>
        <Navbar />
        <CategoryMenu />
        <Profile />
        <Footer />
      </>
    ),
    errorElement: <>
        <Navbar />
        <CategoryMenu />
        <ErrorPage />
        <Footer />
      </>,
  },
  {
    path: '/products',
    element: (
      <>
        <Navbar />
        <CategoryMenu />
        <Products />
        <Footer />
      </>
    ),
    errorElement: <>
        <Navbar />
        <CategoryMenu />
        <ErrorPage />
        <Footer />
      </>,
  },
  {
    path: '/login',
    element: (
      <>
        <Navbar />
        <CategoryMenu />
        <Login />
        <Footer />
      </>
    ),
    errorElement: <>
        <Navbar />
        <CategoryMenu />
        <ErrorPage />
        <Footer />
      </>,
  },
  {
    path: '/product/:productId',
    element: (
      <>
        <Navbar />
        <CategoryMenu />
        <ProductDetails />
        <Footer />
      </>
    ),
    errorElement:<>
        <Navbar />
        <CategoryMenu />
        <ErrorPage />
        <Footer />
      </>,
  },
  {
    path: '/cart',
    element: (
      <>
        <Navbar />
        <CategoryMenu />
        <Cart />
        <Footer />
      </>
    ),
    errorElement: <>
        <Navbar />
        <CategoryMenu />
        <ErrorPage />
        <Footer />
      </>,
  },{
    path: '/about',
    element: (
      <>
        <Navbar />
        <CategoryMenu />
        <AboutUs />
        <Footer />
      </>
    ),
    errorElement: <>
        <Navbar />
        <CategoryMenu />
        <ErrorPage />
        <Footer />
      </>,
  },
  {
    path: '/services',
    element: (
      <>
        <Navbar />
        <CategoryMenu />
        <Services />
        <Footer />
      </>
    ),
    errorElement: <>
        <Navbar />
        <CategoryMenu />
        <ErrorPage />
        <Footer />
      </>,
  },
  {
    path: '/admin',
    element: (
      <>
        <Navbar />
        <CategoryMenu />
        <AdminLayout />
        <Footer />
      </>
    ),
    errorElement: <>
        <Navbar />
        <CategoryMenu />
        <ErrorPage />
        <Footer />
      </>,
    children: [
      { path: 'dashboard', element: <AdminDashboard /> },
      { path: 'products', element: <AdminProducts /> },
      { path: 'users', element: <AdminUsers /> },
      { path: 'orders', element: <AdminOrders /> },
      { path: 'carts', element: <AdminCarts /> },
      { path: 'categories', element: <AdminCategories /> },
      { path: 'brands', element: <AdminBrands /> },
    ],
  },
  {
    path: '/confirm-otp',
    element: (
      <>
        <Navbar />
        <CategoryMenu />
        <ConfirmOTP />
        <Footer />
      </>
    ),
    errorElement:<>
        <Navbar />
        <CategoryMenu />
        <ErrorPage />
        <Footer />
      </>,
  },
  {
    path: '/change-password/:email',
    element: (
      <>
        <Navbar />
        <CategoryMenu />
        <ChangePassword />
        <Footer />
      </>
    ),
    errorElement:<>
        <Navbar />
        <CategoryMenu />
        <ErrorPage />
        <Footer />
      </>
  },{path:"/forgot-password" ,element:(
      <>
        <Navbar />
        <ForgotPassword />
        <Home />
        <Footer />
      </>),errorElement:<>
        <Navbar />
        <CategoryMenu />
        <ErrorPage />
        <Footer />
      </>}
]);

const App = () => {
  return (
    <>
      <RouterProvider router={router} />
    </>
  );
};

export default App;