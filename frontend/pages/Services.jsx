// src/pages/Services.jsx
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Monitor, Shield, Wifi, Code } from 'lucide-react';
import { motion } from 'framer-motion';

const Services = () => {
  const services = [
    {
      title: 'Electronic Sales',
      description: 'High-quality electronic products for all your needs.',
      icon: <Monitor className="w-10 h-10 text-black" />,
    },
    {
      title: 'Security System Sales and Config',
      description: 'Advanced security solutions with professional installation and configuration.',
      icon: <Shield className="w-10 h-10 text-black" />,
    },
    {
      title: 'Bee WiFi Sales and Installation',
      description: 'Fast and reliable WiFi solutions for homes and businesses.',
      icon: <Wifi className="w-10 h-10 text-black" />,
    },
    {
      title: 'Software Services',
      description: 'Custom software development and support services.',
      icon: <Code className="w-10 h-10 text-black" />,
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
        <motion.section
          variants={fadeIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-8 text-center">
            Our Activity Sectors
          </h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.05, boxShadow: '0 10px 20px rgba(0,0,0,0.1)' }}
                transition={{ duration: 0.3 }}
                className="h-full" // Ensure motion div stretches to full height
              >
                <Card
                  className="bg-gradient-to-br from-orange-200 to-pink-400 hover:from-orange-300 hover:to-pink-500 text-black transition-all duration-300 overflow-hidden min-h-[300px] flex flex-col justify-between h-full"
                >
                  <CardHeader className="flex-grow-0">
                    <div className="flex justify-center mb-4">{service.icon}</div>
                    <CardTitle className="text-lg text-center">{service.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <p className="text-sm text-center">{service.description}</p>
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

export default Services;