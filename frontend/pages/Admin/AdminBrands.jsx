// src/pages/Admin/AdminBrands.jsx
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
import { Input } from '@/components/ui/input';
import { Trash } from 'lucide-react';

const AdminBrands = () => {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');

  const fetchBrands = async () => {
    const accessToken = localStorage.getItem('accessToken');
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:8000/api/v1/brand/getall', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.data.success) {
        setBrands(res.data.brands);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load brands');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const handleAddBrand = async (e) => {
    e.preventDefault();
    const accessToken = localStorage.getItem('accessToken');
    try {
      const res = await axios.post(
        'http://localhost:8000/api/v1/brand/add',
        { name },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (res.data.success) {
        toast.success('Brand added');
        fetchBrands();
        setName('');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add brand');
    }
  };

  const handleDelete = async (brandId) => {
    const accessToken = localStorage.getItem('accessToken');
    try {
      const res = await axios.delete(`http://localhost:8000/api/v1/brand/${brandId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.data.success) {
        toast.success('Brand deleted');
        fetchBrands();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Brands</h2>
      <form onSubmit={handleAddBrand} className="mb-6 flex gap-4">
        <Input
          placeholder="Brand name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-64"
          required
        />
        <Button type="submit">Add Brand</Button>
      </form>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {brands.map((brand) => (
            <TableRow key={brand._id}>
              <TableCell>{brand.name}</TableCell>
              <TableCell>
                <Button variant="ghost" onClick={() => handleDelete(brand._id)}>
                  <Trash className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {brands.length === 0 && <p className="mt-4 text-gray-500">No brands found.</p>}
    </div>
  );
};

export default AdminBrands;