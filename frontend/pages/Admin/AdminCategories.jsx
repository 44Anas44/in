// src/pages/Admin/AdminCategories.jsx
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [parentId, setParentId] = useState('');

  const fetchCategories = async () => {
    const accessToken = localStorage.getItem('accessToken');
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:8000/api/v1/category/getall', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.data.success) {
        setCategories(res.data.categories);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    const accessToken = localStorage.getItem('accessToken');
    try {
      const res = await axios.post(
        'http://localhost:8000/api/v1/category/add',
        { name, parentId: parentId === 'none' ? null : parentId }, // Handle 'none' as null
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (res.data.success) {
        toast.success('Category added');
        fetchCategories();
        setName('');
        setParentId('');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add category');
    }
  };

  const handleDelete = async (categoryId) => {
    const accessToken = localStorage.getItem('accessToken');
    try {
      const res = await axios.delete(`http://localhost:8000/api/v1/category/${categoryId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.data.success) {
        toast.success('Category deleted');
        fetchCategories();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  const getCategoryHierarchy = (category) => {
    if (!category.parent) return category.name;
    const parent = categories.find(cat => cat._id === category.parent.toString());
    return parent ? `${getCategoryHierarchy(parent)} > ${category.name}` : category.name;
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Categories</h2>
      <form onSubmit={handleAddCategory} className="mb-6 flex flex-col md:flex-row gap-4">
        <Input
          placeholder="Category name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full md:w-64"
          required
        />
        <Select value={parentId} onValueChange={setParentId}>
          <SelectTrigger className="w-full md:w-64">
            <SelectValue placeholder="Select parent category (optional)" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">None</SelectItem> {/* Use 'none' instead of empty string */}
            {categories.map((cat) => (
              <SelectItem key={cat._id} value={cat._id}>
                {getCategoryHierarchy(cat)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button type="submit">Add Category</Button>
      </form>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Parent</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((category) => (
              <TableRow key={category._id}>
                <TableCell>{category.name}</TableCell>
                <TableCell>
                  {category.parent ? category.parent.name : 'None'}
                </TableCell>
                <TableCell>
                  <Button variant="ghost" onClick={() => handleDelete(category._id)}>
                    <Trash className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {categories.length === 0 && <p className="mt-4 text-gray-500">No categories found.</p>}
    </div>
  );
};

export default AdminCategories;