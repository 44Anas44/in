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
import { Input } from '@/components/ui/input';

const AdminCarts = () => {
  const [carts, setCarts] = useState([]);
  const [filteredCarts, setFilteredCarts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchCarts = async () => {
    const accessToken = localStorage.getItem('accessToken');
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:8000/api/v1/cart/all', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.data.success) {
        setCarts(res.data.carts);
        setFilteredCarts(res.data.carts);
      }
    } catch (error) {
      console.error('Fetch carts error:', error.response?.data, error.message);
      toast.error(error.response?.data?.message || 'Failed to load carts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCarts();
  }, []);

  useEffect(() => {
    const filtered = carts.filter((cart) =>
      cart.userId?.email?.toLowerCase()?.includes(search.toLowerCase()) || false
    );
    setFilteredCarts(filtered);
  }, [search, carts]);

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Users Carts</h2>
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
            <TableHead>Items</TableHead>
            <TableHead>Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredCarts.map((cart) => (
            <TableRow key={cart._id}>
              <TableCell>{cart.userId?.email || 'Unknown User'}</TableCell>
              <TableCell>
                {cart.items.length === 0 ? (
                  <div>No items in cart</div>
                ) : (
                  cart.items.map((item) => {
                    if (!item.productId) {
                      console.warn(`Invalid productId in cart ${cart._id} for item`, item);
                      return (
                        <div key={item.productId?._id || item._id}>
                          Product no longer available x {item.quantity}
                        </div>
                      );
                    }
                    return (
                      <div key={item.productId._id}>
                        {item.productId.productName} x {item.quantity}
                      </div>
                    );
                  })
                )}
              </TableCell>
              <TableCell>{cart.totalPrice} DT</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {filteredCarts.length === 0 && <p className="mt-4 text-gray-500">No carts found.</p>}
    </div>
  );
};

export default AdminCarts;