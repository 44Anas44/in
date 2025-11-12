import React from "react";
import { Link } from "react-router-dom";
import { FaFacebook, FaInstagram, FaPinterest, FaTwitterSquare } from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="bg-orange-200 text-black-200 py-10 relative z-[3000000]">
      <div className="max-w-7xl mx-auto px-4 md:flex md:justify-between">
        {/* info */}
        <div className="mb-6 md:mb-0">
          <Link to="/">
            <img src="b.png" alt="BMS Logo" className="w-32" />
          </Link>
          <p className="mt-2 text-sm">Powering Your World with the Best in Electronics.</p>
          <p className="text-sm">123 Electronics St, Style City, NY 10001</p>
          <p className="text-sm">Email: support@zaptron.com</p>
          <p className="text-sm">Phone: (123) 456-7890</p>
        </div>

        {/* customer service link */}
        <div className="mb-6 md:mb-0">
          <h3 className="text-xl font-semibold text-pink-500 hover:text-pink-600">Customer Service</h3>
          <ul className="mt-2 text-sm space-y-2">
            <li><Link to="#">Contact Us</Link></li>
            <li><Link to="#">Shipping & Returns</Link></li>
            <li><Link to="#">FAQs</Link></li>
            <li><Link to="#">Order Tracking</Link></li>
            <li><Link to="#">Size Guide</Link></li>
          </ul>
        </div>

        {/* social media links */}
        <div className="mb-6 md:mb-0">
          <h3 className="text-xl font-semibold text-pink-500 hover:text-pink-600">Follow Us</h3>
          <div className="flex space-x-4 mt-2">
            <FaFacebook />
            <FaInstagram />
            <FaTwitterSquare />
            <FaPinterest />
          </div>
        </div>

        {/* newsletter subscription */}
      </div>

      {/* bottom section */}
      <div className="mt-8 border-t border-gray-700 pt-6 text-center text-sm">
        <p>&copy; {new Date().getFullYear()} <span className="text-pink-500">BMS</span>. All rights reserved</p>
      </div>
    </footer>
  );
};

export default Footer;