// src/components/ui/CategoryMenu.jsx
import React, { useState, useEffect } from 'react';
import { Button } from './button';
import { Card } from './card';
import { ChevronRight, Menu } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const CategoryItem = ({ category, level = 0, categories, onCategoryClick }) => {
  const [hoveredCategory, setHoveredCategory] = useState(null);

  const getChildCategories = (parentId) => {
    const children = categories.filter((cat) => {
      const parentString = typeof cat.parent === 'object' && cat.parent?._id
        ? cat.parent._id.toString()
        : cat.parent && cat.parent.toString ? cat.parent.toString() : null;
      const parentMatch = parentString === parentId.toString();
      console.log(`Checking child for parent ${parentId} (level ${level + 1}):`, {
        childId: cat._id,
        childName: cat.name,
        parent: parentString,
        parentMatch,
      });
      return parentMatch;
    });
    console.log(`Child categories for ${category.name} (${parentId}, level ${level + 1}):`, children.map(c => ({
      _id: c._id,
      name: c.name,
      parent: c.parent ? c.parent.toString() : null,
    })));
    return children;
  };

  const children = getChildCategories(category._id);

  return (
    <div
      className="relative"
      onMouseEnter={() => {
        console.log(`Hovering category (level ${level}):`, { _id: category._id, name: category.name });
        setHoveredCategory(category._id);
      }}
      onMouseLeave={() => {
        console.log(`Leaving category (level ${level}):`, { _id: category._id, name: category.name });
        setHoveredCategory(null);
      }}
    >
      <div
        className={`flex items-center gap-2 p-2 rounded-md hover:bg-orange-100 cursor-pointer transition-colors duration-200 ml-[${level * 8}px]`}
        onClick={() => onCategoryClick(category._id)}
        role="menuitem"
        aria-label={`Select category ${category.name}`}
      >
        <ChevronRight className={`w-4 h-4 text-violet-800 ${children.length === 0 ? 'invisible' : ''}`} />
        <span className={`text-gray-800 ${level > 0 ? 'text-sm' : 'font-medium'}`}>
          {category.name}
        </span>
      </div>
      <AnimatePresence>
        {hoveredCategory === category._id && children.length > 0 && (
          <motion.div
            variants={{
              hidden: { height: 0, overflow: 'hidden' },
              visible: { height: 'auto', transition: { duration: 0.2 } },
              exit: { height: 0, overflow: 'hidden', transition: { duration: 0.2 } },
            }}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={`flex flex-col gap-1 mt-1 min-h-[20px] overflow-visible ml-[${level * 8}px]`}
          >
            {children.map((child) => (
              <CategoryItem
                key={child._id}
                category={child}
                level={level + 1}
                categories={categories}
                onCategoryClick={onCategoryClick}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const CategoryMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const mockCategories = [];

  const getCategories = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:8000/api/v1/category/getall', {
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
      });
      console.log('API Response:', JSON.stringify(res.data, null, 2));
      if (res.data.success) {
        const fetchedCategories = res.data.categories || [];
        console.log(
          'Processed categories:',
          fetchedCategories.map(cat => ({
            _id: cat._id,
            name: cat.name,
            parent: cat.parent ? cat.parent.toString() : null,
          }))
        );
        setCategories(fetchedCategories.length > 0 ? fetchedCategories : mockCategories);
      } else {
        console.warn('No categories found, using mock data');
        setCategories(mockCategories);
        setError('No categories returned from API, using mock data.');
      }
    } catch (error) {
      console.error('Fetch categories error:', error.response?.data, error.message);
      setError('Failed to load categories, using mock data.');
      setCategories(mockCategories);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getCategories();
  }, []);

  const parentCategories = categories.filter((cat) => !cat.parent || cat.parent === null);
  console.log('Parent categories:', parentCategories.map(cat => ({ _id: cat._id, name: cat.name })));

  const handleCategoryClick = (categoryId) => {
    console.log('Selected category:', categoryId);
    setIsOpen(false);
    navigate(`/products?category=${categoryId}`);
  };

  const menuVariants = {
    open: { x: 0, transition: { duration: 0.3 } },
    closed: { x: '-100%', transition: { duration: 0.3 } },
  };

  return (
    <div className="fixed left-2 pt-37 lg:pt-25 z-[5000000]">
      <Button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-orange-200 hover:bg-orange-100 text-xl text-white rounded-md px-4 py-2 z-[100001]"
        aria-label="Toggle category menu"
      >
        <Menu className=" w-5 h-5 mr-2" />
        Categories
      </Button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            variants={menuVariants}
            initial="closed"
            animate="open"
            exit="closed"
            className=" fixed top-0 left-0 h-full w-64 bg-white shadow-2xl z-[100000] p-4 overflow-visible"
          >
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center w-full pt-25">
                <h2
                  onClick={() => setIsOpen(false)}
                  className="cursor-default text-xl font-bold text-violet-800"
                >
                  Categories               
                </h2>
                <Menu className="w-5 text-violet-800 h-5 ml-10 " onClick={() => setIsOpen(false)} />
              </div>
            </div>
            {loading && <p className="text-gray-600">Loading categories...</p>}
            {error && <p className="text-red-500">No categories found</p>}
            {!loading && !error && categories.length === 0 && (
              <p className="text-gray-600">No categories available.</p>
            )}
            {!loading && !error && categories.length > 0 && (
              <Card className="bg-gray-100 p-4 rounded-md">
                <div className="flex flex-col gap-2" role="menu">
                  <div
                    className="flex items-center gap-2 p-2 rounded-md hover:bg-orange-100 cursor-pointer transition-colors duration-200"
                    onClick={() => handleCategoryClick('All')}
                    role="menuitem"
                    aria-label="Select all categories"
                  >
                    <span className="text-gray-800 font-medium">All Categories</span>
                  </div>
                  {parentCategories.map((parent) => (
                    <CategoryItem
                      key={parent._id}
                      category={parent}
                      level={0}
                      categories={categories}
                      onCategoryClick={handleCategoryClick}
                    />
                  ))}
                </div>
              </Card>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CategoryMenu;