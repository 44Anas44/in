// src/pages/Admin/AdminLayout.jsx
import React, { useState, useEffect } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Button } from '@/components/ui/button';
import { LogOut, Menu } from 'lucide-react';

const AdminLayout = () => {
  const { user } = useSelector((store) => store.user);
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
    }
  }, [user, navigate]);

  if (!user || user.role !== 'admin') {
    return null;
  }

  return (
    <>
      <div className="min-h-screen bg-pink-200 pt-30 lg:pt-20">
        <div className="flex flex-col md:flex-row">
          <Button 
            variant="outline" 
            className="md:hidden mb-4" 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            <Menu className="h-4 w-4 mr-2" /> Menu
          </Button>
          <aside className={`w-64 bg-pink-100 shadow-md min-h-[calc(100vh-64px)] ${isSidebarOpen ? 'block' : 'hidden'} md:block`}>
            <div className='pt-10'>
              <ul className="mt-4">
                <li>
                  <Link to="/admin/dashboard" className="block p-4 hover:bg-gray-100 text" onClick={() => setIsSidebarOpen(false)}>Dashboard</Link>
                </li>
                <li>
                  <Link to="/admin/products" className="block p-4 hover:bg-gray-100" onClick={() => setIsSidebarOpen(false)}>Products</Link>
                </li>
                <li>
                  <Link to="/admin/users" className="block p-4 hover:bg-gray-100" onClick={() => setIsSidebarOpen(false)}>Users</Link>
                </li>
                <li>
                  <Link to="/admin/orders" className="block p-4 hover:bg-gray-100" onClick={() => setIsSidebarOpen(false)}>Orders</Link>
                </li>
                <li>
                  <Link to="/admin/carts" className="block p-4 hover:bg-gray-100" onClick={() => setIsSidebarOpen(false)}>Users Carts</Link>
                </li>
                <li>
                  <Link to="/admin/categories" className="block p-4 hover:bg-gray-100" onClick={() => setIsSidebarOpen(false)}>Categories</Link>
                </li>
                <li>
                  <Link to="/admin/brands" className="block p-4 hover:bg-gray-100" onClick={() => setIsSidebarOpen(false)}>Brands</Link>
                </li>
              </ul>
            </div>
          </aside>
          <main className="flex-1 p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </>
  );
};

export default AdminLayout;