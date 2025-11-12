import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setProducts } from '@/redux/productSlice';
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
import { Pencil, Trash } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useDropzone } from 'react-dropzone';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

const AdminProducts = () => {
  const dispatch = useDispatch();
  const { products } = useSelector((store) => store.product);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [formData, setFormData] = useState({
    productName: '',
    productDesc: '',
    productPrice: '',
    categories: [],
    brand: '',
    existingImages: [],
  });
  const [files, setFiles] = useState([]);
  const [isEdit, setIsEdit] = useState(false);
  const [editId, setEditId] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:8000/api/v1/product/getallproducts');
      if (res.data.success) {
        dispatch(setProducts(res.data.products || []));
        setFilteredProducts(res.data.products || []);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    const accessToken = localStorage.getItem('accessToken');
    try {
      const res = await axios.get('http://localhost:8000/api/v1/category/getall', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.data.success) {
        setCategories(res.data.categories);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load categories');
    }
  };

  const fetchBrands = async () => {
    const accessToken = localStorage.getItem('accessToken');
    try {
      const res = await axios.get('http://localhost:8000/api/v1/brand/getall', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.data.success) {
        setBrands(res.data.brands);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load brands');
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchBrands();
  }, []);

  useEffect(() => {
    const filtered = products.filter((product) =>
      product.productName.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredProducts(filtered);
  }, [search, products]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCategoryChange = (categoryId, checked) => {
    setFormData((prev) => ({
      ...prev,
      categories: checked
        ? [...prev.categories, categoryId]
        : prev.categories.filter((id) => id !== categoryId),
    }));
  };

  const { getRootProps, getInputProps } = useDropzone({
    accept: 'image/*',
    onDrop: (acceptedFiles) => {
      const totalImages = files.length + (isEdit ? formData.existingImages.length : 0) + acceptedFiles.length;
      if (totalImages > 5) {
        toast.error('You can upload a maximum of 5 images total');
        return;
      }
      setFiles([...files, ...acceptedFiles].slice(0, 5));
    },
    multiple: true,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const accessToken = localStorage.getItem('accessToken');
    if (!formData.productName || !formData.productDesc || !formData.productPrice || !formData.brand || formData.categories.length === 0) {
      toast.error('All fields are required');
      return;
    }
    const totalImages = files.length + (isEdit ? formData.existingImages.length : 0);
    if (totalImages > 5) {
      toast.error('Total images (new and existing) cannot exceed 5');
      return;
    }
    const data = new FormData();
    Object.keys(formData).forEach((key) => {
      if (key === 'categories' || key === 'existingImages') {
        data.append(key, JSON.stringify(formData[key]));
      } else {
        data.append(key, formData[key]);
      }
    });
    files.forEach((file) => data.append('files', file)); // Changed 'images' to 'files'

    try {
      let res;
      if (isEdit) {
        res = await axios.put(`http://localhost:8000/api/v1/product/update/${editId}`, data, {
          headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'multipart/form-data' },
        });
      } else {
        res = await axios.post('http://localhost:8000/api/v1/product/add', data, {
          headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'multipart/form-data' },
        });
      }
      if (res.data.success) {
        toast.success(isEdit ? 'Product updated' : 'Product added');
        fetchProducts();
        resetForm();
      }
    } catch (error) {
      console.error('Submit error:', error.response?.data);
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (product) => {
    setFormData({
      productName: product.productName,
      productDesc: product.productDesc,
      productPrice: product.productPrice,
      categories: product.categories.map(cat => cat._id),
      brand: product.brand._id,
      existingImages: product.productImg.map(img => img.public_id),
    });
    setEditingProduct(product);
    setIsEdit(true);
    setEditId(product._id);
    setIsDialogOpen(true);
  };

  const handleDelete = async (productId) => {
    const accessToken = localStorage.getItem('accessToken');
    try {
      const res = await axios.delete(`http://localhost:8000/api/v1/product/delete/${productId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.data.success) {
        toast.success('Product deleted');
        fetchProducts();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  const resetForm = () => {
    setFormData({
      productName: '',
      productDesc: '',
      productPrice: '',
      categories: [],
      brand: '',
      existingImages: [],
    });
    setFiles([]);
    setIsEdit(false);
    setEditId(null);
    setEditingProduct(null);
    setIsDialogOpen(false);
  };

  const getCategoryHierarchy = (category, allCategories = categories) => {
    if (!category.parent) return category.name;
    const parent = allCategories.find(cat => cat._id === category.parent);
    return parent ? `${getCategoryHierarchy(parent, allCategories)} > ${category.name}` : category.name;
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
        <h2 className="text-2xl font-bold">Products</h2>
        <Input
          placeholder="Search by product name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:w-64"
        />
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { setIsEdit(false); resetForm(); }}>Add Product</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg overflow-y-auto max-h-[90vh]">
            <DialogHeader>
              <DialogTitle>{isEdit ? 'Edit Product' : 'Add Product'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="productName">Name</Label>
                <Input id="productName" name="productName" value={formData.productName} onChange={handleInputChange} required />
              </div>
              <div>
                <Label htmlFor="productDesc">Description</Label>
                <Textarea id="productDesc" name="productDesc" value={formData.productDesc} onChange={handleInputChange} required />
              </div>
              <div>
                <Label htmlFor="productPrice">Price</Label>
                <Input id="productPrice" name="productPrice" type="number" value={formData.productPrice} onChange={handleInputChange} required />
              </div>
              <div>
                <Label>Categories</Label>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {categories.map((category) => (
                    <div key={category._id} className="flex items-center">
                      <Checkbox
                        id={category._id}
                        checked={formData.categories.includes(category._id)}
                        onCheckedChange={(checked) => handleCategoryChange(category._id, checked)}
                      />
                      <label htmlFor={category._id} className="ml-2">{getCategoryHierarchy(category)}</label>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <Label htmlFor="brand">Brand</Label>
                <Select name="brand" value={formData.brand} onValueChange={(value) => setFormData({ ...formData, brand: value })} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select brand" />
                  </SelectTrigger>
                  <SelectContent>
                    {brands.map((brand) => (
                      <SelectItem key={brand._id} value={brand._id}>
                        {brand.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div {...getRootProps()} className="border-dashed border-2 p-4 cursor-pointer">
                <input {...getInputProps()} />
                <p>Drag 'n' drop up to 5 images here, or click to select</p>
              </div>
              <div>
                <Label>Uploaded Images</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {files.map((file, index) => (
                    <div key={index} className="relative">
                      <img
                        src={URL.createObjectURL(file)}
                        alt={`Preview ${index}`}
                        className="w-20 h-20 object-cover rounded"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute top-0 right-0 bg-red-500 text-white"
                        onClick={() => setFiles(files.filter((_, i) => i !== index))}
                      >
                        X
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
              {isEdit && editingProduct && (
                <div>
                  <Label>Existing Images (select to keep)</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.existingImages.map((publicId, index) => {
                      const image = editingProduct.productImg.find(img => img.public_id === publicId);
                      return (
                        <div key={publicId} className="relative">
                          <img
                            src={image?.url || 'https://via.placeholder.com/50'}
                            alt={`Existing ${index}`}
                            className="w-20 h-20 object-cover rounded"
                          />
                          <Checkbox
                            id={`existing-img-${publicId}`}
                            checked={formData.existingImages.includes(publicId)}
                            onCheckedChange={(checked) => {
                              setFormData((prev) => ({
                                ...prev,
                                existingImages: checked
                                  ? [...prev.existingImages, publicId]
                                  : prev.existingImages.filter((id) => id !== publicId),
                              }));
                            }}
                            className="absolute top-0 right-0"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              <Button type="submit">{isEdit ? 'Update' : 'Add'}</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-20">Image</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Categories</TableHead>
              <TableHead>Brand</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.map((product) => (
              <TableRow key={product._id}>
                <TableCell>
                  <img
                    src={product.productImg[0]?.url || 'https://via.placeholder.com/50'}
                    alt={product.productName}
                    className="w-12 h-12 object-contain rounded"
                  />
                </TableCell>
                <TableCell>{product.productName}</TableCell>
                <TableCell>{product.productPrice} DT</TableCell>
                <TableCell>{product.categories.map(cat => cat.name).join(', ')}</TableCell>
                <TableCell>{product.brand.name}</TableCell>
                <TableCell>
                  <Button variant="ghost" onClick={() => handleEdit(product)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" onClick={() => handleDelete(product._id)}>
                    <Trash className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {filteredProducts.length === 0 && <p className="mt-4 text-gray-500">No products found.</p>}
    </div>
  );
};

export default AdminProducts;