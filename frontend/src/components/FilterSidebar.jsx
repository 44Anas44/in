// src/components/FilterSidebar.jsx
import React, { useState } from 'react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Range } from 'react-range';
import { ChevronRight, Filter, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const FilterSidebar = ({
  category,
  setCategory,
  search,
  setSearch,
  brand,
  setBrand,
  categories,
  brands,
  priceRange,
  setPriceRange,
}) => {
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // New state for sidebar toggle
  const [hoveredCategory, setHoveredCategory] = useState(null);
  const navigate = useNavigate();

  const handleCategoryClick = (val) => {
    setCategory(val);
    setIsCategoryMenuOpen(false);
    setIsSidebarOpen(false); // Close sidebar on category selection
    navigate(`/products?category=${val}`);
  };

  const handleBrandChange = (e) => {
    setBrand(e.target.value);
  };

  const handleMinChange = (e) => {
    const value = Number(e.target.value);
    if (value < priceRange[1]) setPriceRange([value, priceRange[1]]);
  };

  const handleMaxChange = (e) => {
    const value = Number(e.target.value);
    if (value > priceRange[0]) setPriceRange([priceRange[0], value]);
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setBrand('All');
    setPriceRange([0, 1999999]);
    setIsSidebarOpen(false); // Close sidebar on reset
    navigate('/products');
  };

  // Group categories by parent
  const parentCategories = categories.filter((cat) => !cat.parent);
  const getChildCategories = (parentId) =>
    categories.filter((cat) => cat.parent && cat.parent.toString() === parentId.toString());

  // Animation variants for sliding menu and sidebar
  const menuVariants = {
    open: { x: 0, opacity: 1, transition: { duration: 0.3 } },
    closed: { x: '-100%', opacity: 0, transition: { duration: 0.3 } },
  };

  return (
    <>
      {/* Toggle Button for Mobile */}
      <Button 
        variant="outline"
        className="md:hidden fixed top-50 bg-orange-200 text-white left-4 z-50 "
        onClick={() => setIsSidebarOpen(true)}
      >
        <Filter className="w-6 h-6" />
      </Button>

      {/* Sidebar */}
      <AnimatePresence>
        {(isSidebarOpen || window.innerWidth >= 768) && (
          <motion.div
            variants={menuVariants}
            initial="closed"
            animate="open"
            exit="closed"
            className={`
              bg-gray-100 mt-10 p-4 rounded-md h-max
              fixed  w-72 top-23 px-4 
               md:w-64 lg:w-72
              md:static md:mt-10  z-[4000000]
              ${isSidebarOpen ? 'block' : 'hidden md:block'}
            `}
          >
            {/* Close Button for Mobile */}
            <Button
              variant="ghost"
              className="md:hidden absolute top-4 right-4"
              onClick={() => setIsSidebarOpen(false)}
            >
              <X className="w-6 h-6" />
            </Button>

            <div className=" mt-12 md:mt-0">
              <Input
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-white p-2 rounded-md border-gray-400 border-2 w-full"
              />

              
              {/* Brands */}
              <h1 className="mt-5 font-semibold text-xl">Brands</h1>
              <select
                className="bg-white w-full p-2 border-gray-200 border-2 rounded-md text-sm"
                value={brand}
                onChange={handleBrandChange}
              >
                {[{ _id: 'All', name: 'All' }, ...brands].map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name.toUpperCase()}
                  </option>
                ))}
              </select>

              {/* Price Range */}
              <h1 className="mt-5 font-semibold text-xl mb-3">Price Range</h1>
              <div className="flex flex-col gap-2">
                <label className="text-sm">
                  Price Range: {priceRange[0]} DT - {priceRange[1]} DT
                </label>
                <div className="flex gap-2 items-center">
                  <input
                    type="number"
                    min="0"
                    max="10000"
                    value={priceRange[0]}
                    onChange={handleMinChange}
                    className="w-16 md:w-20 p-1 border border-gray-300 rounded text-sm"
                  />
                  <span>-</span>
                  <input
                    type="number"
                    min="0"
                    max="10000"
                    value={priceRange[1]}
                    onChange={handleMaxChange}
                    className="w-16 md:w-20 p-1 border border-gray-300 rounded text-sm"
                  />
                </div>
                <div className="mt-2">
                  <Range
                    step={10}
                    min={0}
                    max={10000}
                    values={priceRange}
                    onChange={(values) => setPriceRange(values)}
                    renderTrack={({ props, children }) => (
                      <div
                        {...props}
                        className="h-1 w-full bg-gray-300 rounded"
                        style={{
                          ...props.style,
                          background: `linear-gradient(to right, #d1d5db ${priceRange[0] / 100}%,
                            #6b46c1 ${(priceRange[0] / 100) + 1}%,
                            #6b46c1 ${(priceRange[1] / 100) - 1}%,
                            #d1d5db ${priceRange[1] / 100}%)`,
                        }}
                      >
                        {children}
                      </div>
                    )}
                    renderThumb={({ props }) => (
                      <div
                        {...props}
                        className="h-4 w-4 bg-white border-2 border-purple-700 rounded-full focus:outline-none"
                      />
                    )}
                  />
                </div>
              </div>

              {/* Reset */}
              <Button
                onClick={resetFilters}
                className="bg-orange-200 text-white mt-5 cursor-pointer w-full"
              >
                Reset
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default FilterSidebar;