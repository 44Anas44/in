// src/pages/Profile.jsx
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import userLogo from '../public/user.png';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'sonner';
import axios from 'axios';
import { setUser } from '@/redux/userSlice';

const Profile = () => {
  const { user } = useSelector((store) => store.user);
  const params = useParams();
  const userId = params.userId;
  const [updateUser, setUpdateUser] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phoneNo: user?.phoneNo || '',
    adress: user?.adress || '',
    city: user?.city || '',
    zipCode: user?.zipCode || '',
    profilePic: user?.profilePic || '',
    role: user?.role || '',
  });
  const [file, setFile] = useState(null);
  const [orders, setOrders] = useState([]);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      const accessToken = localStorage.getItem('accessToken');
      if (!accessToken) {
        toast.error('Please log in to view orders');
        navigate('/login');
        return;
      }
      try {
        const response = await axios.get('http://localhost:8000/api/v1/order/get', {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        setOrders(response.data.orders || []);
      } catch (err) {
        console.error('Fetch orders error:', err.response?.data, err.message, err.stack);
        toast.error(err.response?.data?.message || 'Failed to load orders');
        if (err.response?.data?.message === 'Access Token Failed') {
          navigate('/login');
        }
      }
    };
    fetchOrders();
  }, [navigate]);

  const handleChange = (e) => {
    setUpdateUser({ ...updateUser, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setUpdateUser({ ...updateUser, profilePic: URL.createObjectURL(selectedFile) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const accessToken = localStorage.getItem('accessToken');
    try {
      const formData = new FormData();
      formData.append('firstName', updateUser.firstName);
      formData.append('lastName', updateUser.lastName);
      formData.append('email', updateUser.email);
      formData.append('phoneNo', updateUser.phoneNo);
      formData.append('city', updateUser.city);
      formData.append('zipCode', updateUser.zipCode);
      formData.append('adress', updateUser.adress);
      formData.append('role', updateUser.role);
      if (file) {
        formData.append('file', file);
      }
      const res = await axios.put(`http://localhost:8000/api/v1/user/update/${userId}`, formData, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      if (res.data.success) {
        toast.success(res.data.message);
        dispatch(setUser(res.data.user));
      }
    } catch (error) {
      console.error('Update profile error:', error.response?.data, error.message, err.stack);
      toast.error(error.response?.data?.message || 'Failed to update profile');
    }
  };

  return (
    <div className="pt-40 lg:pt-25 min-h-screen bg-pink-500">
      <Tabs defaultValue="profile" className=" pt-10 sm:pt-0 max-w-7xl mx-auto items-center">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
        </TabsList>
        <TabsContent value="profile">
          <div className="pb-5 2xl:pb-0 flex flex-col justify-center items-center bg-pink-500">
            <h1 className="font-bold mb-7 text-2xl text-black">Update Profile</h1>
            <div className="w-full md:flex gap-10 justify-between items-start px-7 max-w-2xl">
              <div className="flex flex-col items-center pb-5">
                <img
                  src={updateUser?.profilePic || userLogo}
                  alt=""
                  className="w-32 h-32 rounded-full object-cover border-4 border-orange-700"
                />
                <Label className="mt-4 cursor-pointer bg-orange-200 text-white px-4 py-2 rounded-lg hover:bg-orange-100">
                  Change Picture
                  <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                </Label>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4 shadow-lg p-5 rounded-lg bg-white">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="block text-sm font-medium">First Name</Label>
                    <Input
                      type="text"
                      name="firstName"
                      className="w-full border rounded-lg px-3 py-2 mt-1"
                      value={updateUser.firstName}
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <Label className="block text-sm font-medium">Last Name</Label>
                    <Input
                      type="text"
                      name="lastName"
                      className="w-full border rounded-lg px-3 py-2 mt-1"
                      value={updateUser.lastName}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div>
                  <Label className="block text-sm font-medium">Email</Label>
                  <Input
                    type="email"
                    disabled
                    name="email"
                    className="w-full border rounded-lg px-3 py-2 mt-1 cursor-not-allowed"
                    value={updateUser.email}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <Label className="block text-sm font-medium">Phone Number</Label>
                  <Input
                    type="text"
                    name="phoneNo"
                    className="w-full border rounded-lg px-3 py-2 mt-1"
                    value={updateUser.phoneNo}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <Label className="block text-sm font-medium">Address</Label>
                  <Input
                    type="text"
                    name="adress"
                    className="w-full border rounded-lg px-3 py-2 mt-1"
                    value={updateUser.adress}
                    onChange={handleChange}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="block text-sm font-medium">City</Label>
                    <Input
                      type="text"
                      name="city"
                      className="w-full border rounded-lg px-3 py-2 mt-1"
                      value={updateUser.city}
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <Label className="block text-sm font-medium">Postal Code</Label>
                    <Input
                      type="text"
                      name="zipCode"
                      className="w-full border rounded-lg px-3 py-2 mt-1"
                      value={updateUser.zipCode}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <Button
                  type="submit"
                  className="w-full mt-4 bg-orange-200 hover:bg-orange-100 text-white font-semibold py-2 rounded-lg"
                >
                  Update Profile
                </Button>
              </form>
            </div>
            <Button
                  onClick={() => navigate('/confirm-otp', { state: { email: user.email } })}
                  className="md:w-full max-w-xl mt-4 bg-orange-100 hover:bg-white text-white font-semibold py-2 rounded-lg"
                >
                  Change Password
                </Button>
          </div>
        </TabsContent>
        <TabsContent className='px-2 md:px-0 pb-5 2xl:pb-0' value="orders">
          <Card>
            <CardHeader>
              <CardTitle>Your Orders</CardTitle>
            </CardHeader>
            <CardContent>
              {orders.length === 0 ? (
                <p className="text-gray-500">No orders found.</p>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order._id} className="border p-4 rounded-lg">
                      <h3 className="font-semibold">Order #{order._id}</h3>
                      <p>Date: {new Date(order.createdAt).toLocaleDateString()}</p>
                      <p>Status: {order.status}</p>
                      <p>Total: {(order.totalPrice + order.shippingFee).toFixed(2)} DT (Subtotal: {order.totalPrice.toFixed(2)} DT + Shipping: {order.shippingFee.toFixed(2)} DT)</p>
                      <p>Delivery: {order.userInfo.adress}, {order.userInfo.city}, {order.userInfo.zipCode}</p>
                      <p>Phone: {order.userInfo.phoneNo}</p>
                      <h4 className="font-semibold mt-2">Items:</h4>
                      <ul className="list-disc pl-5">
                        {order.items.map((item) => (
                          <li key={item.productId?._id || item._id}>
                            {item.productId ? (
                              `${item.productName} (Qty: ${item.quantity}, Price: ${item.price.toFixed(2)} DT)`
                            ) : (
                              `Product no longer available (Qty: ${item.quantity}, Price: ${item.price.toFixed(2)} DT)`
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Profile;