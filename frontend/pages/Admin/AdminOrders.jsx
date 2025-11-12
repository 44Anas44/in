// src/pages/Admin/AdminOrders.jsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Trash } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const statusColors = {
  pending: 'bg-pink-500',
  canceled: 'bg-red-500',
  done: 'bg-green-500',
  confirmed: 'bg-blue-500',
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchOrders = async () => {
    const accessToken = localStorage.getItem('accessToken');
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:8000/api/v1/order/all', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.data.success) {
        setOrders(res.data.orders);
        setFilteredOrders(res.data.orders);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    const filtered = orders.filter((order) =>
      order.userId.email.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredOrders(filtered);
  }, [search, orders]);

  const handleDelete = async (orderId) => {
    const accessToken = localStorage.getItem('accessToken');
    try {
      const res = await axios.delete(`http://localhost:8000/api/v1/order/${orderId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.data.success) {
        toast.success('Order deleted');
        fetchOrders();
      }
    } catch(error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    const accessToken = localStorage.getItem('accessToken');
    try {
      const res = await axios.put(`http://localhost:8000/api/v1/order/${orderId}/status`, { status: newStatus }, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.data.success) {
        toast.success('Status updated');
        fetchOrders();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Status update failed');
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Orders</h2>
        <Input
          placeholder="Search by user email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-64"
        />
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>Total</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredOrders.map((order) => (
            <TableRow key={order._id}>
              <TableCell>{order.userId.email}</TableCell>
              <TableCell>{order.totalPrice + order.shippingFee} DT</TableCell>
              <TableCell>
                <Select value={order.status} onValueChange={(value) => handleStatusChange(order._id, value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="done">Done</SelectItem>
                    <SelectItem value="canceled">Canceled</SelectItem>
                  </SelectContent>
                </Select>
                <Badge className={`${statusColors[order.status]} text-white ml-2`}>{order.status}</Badge>
              </TableCell>
              <TableCell>
                <Button variant="ghost" onClick={() => handleDelete(order._id)}>
                  <Trash className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {filteredOrders.length === 0 && <p className="mt-4 text-gray-500">No orders found.</p>}
    </div>
  );
};

export default AdminOrders;