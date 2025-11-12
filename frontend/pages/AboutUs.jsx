// src/pages/AboutUs.jsx
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Instagram, Facebook, Phone, Mail } from 'lucide-react';
import { motion } from 'framer-motion';

const AboutUs = () => {
  // Placeholder data for team members
  const teamMembers = [
    { name: 'John Doe', role: 'CEO', image: 'https://via.placeholder.com/150' },
    { name: 'Jane Smith', role: 'CTO', image: 'https://via.placeholder.com/150' },
    { name: 'Alice Johnson', role: 'Marketing Lead', image: 'https://via.placeholder.com/150' },
    { name: 'Bob Brown', role: 'Product Manager', image: 'https://via.placeholder.com/150' },
  ];

  // Placeholder data for sponsors
  const sponsors = Array(10).fill('https://via.placeholder.com/100');

  // Contact data
  const contacts = [
    {
      title: 'Call Us',
      icon: <Phone className="w-8 h-8 text-black" />,
      detail: '[Phone Placeholder: +1-123-456-7890]',
      href: 'tel:[+1-123-456-7890]',
    },
    {
      title: 'Email Us',
      icon: <Mail className="w-8 h-8 text-black" />,
      detail: '[Email Placeholder: contact@company.com]',
      href: 'mailto:[contact@company.com]',
    },
    {
      title: 'Facebook',
      icon: <Facebook className="w-8 h-8 text-black" />,
      detail: 'Follow us on Facebook',
      href: '[Facebook Placeholder]',
    },
    {
      title: 'Instagram',
      icon: <Instagram className="w-8 h-8 text-black" />,
      detail: 'Follow us on Instagram',
      href: '[Instagram Placeholder]',
    },
  ];

  // Animation variants
  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-500 to-orange-400">
      <div className="pt-45 md:pt-35 lg:pt-25 pb-10">
        {/* Hero Slide */}
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="relative  overflow-hidden"
        >
          <img
            src="C.png"
            alt="Company Hero"
            className="w-full h-full object-cover"
          />
        </motion.section>

        {/* Company Info */}
        <motion.section
          variants={fadeIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12"
        >
          <Card className="bg-white shadow-lg rounded-lg p-6">
            <CardHeader>
              <CardTitle className="text-3xl font-bold text-pink-400">About Us</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 text-lg leading-relaxed">
                Founded in [Creation Date Placeholder], our company is dedicated to [Goals Placeholder: Innovating technology solutions for a better future]. Our objective is to [Objective Placeholder: Deliver cutting-edge products and services that empower our customers and transform industries], ensuring we provide unparalleled value to our community.
              </p>
            </CardContent>
          </Card>
        </motion.section>

        {/* Team Members */}
        <motion.section
          variants={fadeIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12"
        >
          <h2 className="text-2xl font-bold text-white mb-6">Our Team</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {teamMembers.map((member, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.05, boxShadow: '0 10px 20px rgba(0,0,0,0.1)' }}
                transition={{ duration: 0.3 }}
              >
                <Card className="bg-white overflow-hidden">
                  <CardHeader className="p-0">
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-full h-48 object-cover rounded-t-md"
                    />
                  </CardHeader>
                  <CardContent className="pt-4 text-center">
                    <h3 className="text-lg font-semibold text-white">{member.name}</h3>
                    <p className="text-gray-600">{member.role}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.section>

        <motion.section
          variants={fadeIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12"
        >
          <h2 className="text-2xl font-bold text-white mb-6">Our Sponsors</h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-5  gap-4">
            {sponsors.map((logo, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.1 }}
                transition={{ duration: 0.3 }}
                className="bg-white p-4 rounded-lg shadow-md items-center justify-center"
              >
                <img
                  src={logo}
                  alt={`Sponsor ${index + 1}`}
                  className="w-full h-16 object-contain filter grayscale hover:grayscale-0 transition-all duration-300"
                />
              </motion.div>
            ))}
          </div>
        </motion.section>

        <motion.section
          variants={fadeIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12"
        >
          <h2 className="text-2xl font-bold text-white mb-6">Our Location</h2>
          <Card className="bg-white shadow-lg rounded-lg overflow-hidden">
            <CardContent className="p-0">
              <iframe
                title="Company Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3153.019020324871!2d-122.419415484681!3d37.774929779759!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8085808f7d5e3b61%3A0x3b1a8c6b8f2c4c1!2sSan+Francisco%2C+CA!5e0!3m2!1sen!2sus!4v1631234567890"
                width="100%"
                height="400"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
              />
            </CardContent>
          </Card>
        </motion.section>

        <motion.section
          variants={fadeIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 mb-12"
        >
          <h2 className="text-2xl font-bold text-white mb-6">Contact Us</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {contacts.map((contact, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.05, boxShadow: '0 10px 20px rgba(0,0,0,0.1)' }}
                transition={{ duration: 0.3 }}
                className="h-full"
              >
                <Card
                  className="bg-gradient-to-br from-pink-300 to-orange-200 hover:from-pink-300 hover:to-orange-100 text-black transition-all duration-300 min-h-[200px] flex flex-col justify-between h-full"
                >
                  <CardHeader className="flex-grow-0">
                    <div className="flex justify-center mb-4">{contact.icon}</div>
                    <CardTitle className="text-lg text-center">{contact.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <a
                      href={contact.href}
                      className="text-sm text-center block hover:underline"
                    >
                      {contact.detail}
                    </a>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.section>
      </div>
    </div>
  );
};

export default AboutUs;