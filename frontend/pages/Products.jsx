import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setProducts } from '@/redux/productSlice';
import axios from 'axios';
import { toast } from 'sonner';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import FilterSidebar from '../src/components/FilterSidebar';
import ProductCard from '../src/components/ui/ProductCard';
import { useLocation, useNavigate } from 'react-router-dom';

const Products = () => {
  const { products } = useSelector((store) => store.product);
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [brand, setBrand] = useState('All');
  const [priceRange, setPriceRange] = useState([0, 2000]);
  const [sortOrder, setSortOrder] = useState('default');
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();

  // Extract category from query params
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const categoryId = params.get('category');
    if (categoryId) {
      setCategory(categoryId);
    }
  }, [location.search]);

  const getAllProducts = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:8000/api/v1/product/getallproducts');
      if (res.data.success) {
        setAllProducts(res.data.products || []);
        dispatch(setProducts(res.data.products || []));
      } else {
        setError('Failed to load products.');
        toast.error(res.data.message || 'Failed to load products');
      }
    } catch (error) {
      console.error('Fetch products error:', error.response?.data, error.message);
      setError('Failed to load products. Please try again.');
      toast.error(error.response?.data?.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const getCategories = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/v1/category/getall', {
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
      });
      if (res.data.success) {
        setCategories(res.data.categories || []);
      }
    } catch (error) {
      console.error('Fetch categories error:', error.response?.data, error.message);
      toast.error(error.response?.data?.message || 'Failed to load categories');
    }
  };

  const getBrands = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/v1/brand/getall', {
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
      });
      if (res.data.success) {
        setBrands(res.data.brands || []);
      }
    } catch (error) {
      console.error('Fetch brands error:', error.response?.data, error.message);
      toast.error(error.response?.data?.message || 'Failed to load brands');
    }
  };

  useEffect(() => {
    getAllProducts();
    getCategories();
    getBrands();
  }, []);

  useEffect(() => {
    if (allProducts.length === 0) return;
    let filtered = [...allProducts];
    if (search.trim() !== '') {
      filtered = filtered.filter((p) =>
        p.productName?.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (category !== 'All') {
      filtered = filtered.filter((p) =>
        p.categories.some((cat) => (cat._id ? cat._id.toString() : cat.toString()) === category)
      );
    }
    if (brand !== 'All') {
      filtered = filtered.filter((p) =>
        p.brand?._id
          ? p.brand._id.toString() === brand
          : p.brand.toString() === brand
      );
    }
    filtered = filtered.filter(
      (p) =>
        typeof p.productPrice === 'number' &&
        p.productPrice >= priceRange[0] &&
        p.productPrice <= priceRange[1]
    );
    let sorted = [...filtered];
    if (sortOrder === 'Asc') {
      sorted = sorted.sort((a, b) => {
        const aPrice = typeof a.productPrice === 'number' ? a.productPrice : Infinity;
        const bPrice = typeof b.productPrice === 'number' ? bPrice : Infinity;
        return aPrice - bPrice;
      });
    } else if (sortOrder === 'Desc') {
      sorted = sorted.sort((a, b) => {
        const aPrice = typeof b.productPrice === 'number' ? bPrice : -Infinity;
        const bPrice = typeof a.productPrice === 'number' ? a.productPrice : -Infinity;
        return aPrice - bPrice;
      });
    } else if (sortOrder === 'nameAsc') {
      sorted = sorted.sort((a, b) =>
        a.productName.toLowerCase().localeCompare(b.productName.toLowerCase())
      );
    } else if (sortOrder === 'nameDesc') {
      sorted = sorted.sort((a, b) =>
        b.productName.toLowerCase().localeCompare(a.productName.toLowerCase())
      );
    } else if (sortOrder === 'latest') {
      sorted = sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    dispatch(setProducts(sorted));
    const params = new URLSearchParams();
    if (category !== 'All') params.set('category', category);
    navigate(`/products?${params.toString()}`, { replace: true });
  }, [search, category, brand, sortOrder, priceRange, allProducts, navigate]);

  if (loading) {
    return (
      <div className="pt-20 sm:pt-24 flex justify-center items-center min-h-screen bg-pink-500">
        <p className="text-base sm:text-lg">Loading products...</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="pt-20 sm:pt-24 flex justify-center items-center min-h-screen bg-pink-500">
        <p className="text-red-500 text-base sm:text-lg">{error}</p>
      </div>
    );
  }

  return (
    <div className="pt-35 sm:pt-40 w-full pb-10 bg-pink-500 min-h-screen">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-4 md:gap-7 px-4">
        <FilterSidebar 
          search={search}
          setSearch={setSearch}
          brand={brand}
          setBrand={setBrand}
          category={category}
          setCategory={setCategory}
          categories={categories}
          brands={brands}
          priceRange={priceRange}
          setPriceRange={setPriceRange}
        />
        <div className="flex flex-col flex-1">
          <div className="flex justify-end mb-4">
            <Select onValueChange={(value) => setSortOrder(value)} className="w-full sm:w-[180px] md:w-[200px]">
              <SelectTrigger className="bg-white text-sm sm:text-base">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="default">Default</SelectItem>
                  <SelectItem value="Asc">Price: Low to High</SelectItem>
                  <SelectItem value="Desc">Price: High to Low</SelectItem>
                  <SelectItem value="nameAsc">Name: A-Z</SelectItem>
                  <SelectItem value="nameDesc">Name: Z-A</SelectItem>
                  <SelectItem value="latest">Latest Added</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-7">
            {products.length === 0 ? (
              <p className="text-base sm:text-lg text-gray-500 col-span-full text-center">
                No products found.
              </p>
            ) : (
              products.map((product) => (
                <ProductCard key={product._id} product={product} loading={loading} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Products;