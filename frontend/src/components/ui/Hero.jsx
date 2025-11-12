import React from "react";
import { Button } from "./button";
const Hero = () => {
    
  return (
    <section className="bg-gradient-to-r from-pink-500 to-orange-400 text-white py-16">
        <div className="max-w-7xl mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-8 items-center pt-30 lg:pt-8">
                <div>
                    <h1 className="text-4xl md:text-6xl font-bold mb-4">Latest Products At Best Prices</h1>
                    <p className="text-xl mb-6 text-orange-200">Discover cutting-edge technology with unbeatable deals</p>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <Button className="bg-black text-pink-500 hover:bg-pink-400 hover:text-pink-500 hover:bg-orange-100">Shop Now</Button>
                        <Button variant='outline' className="border-black text-black hover:bg-white hover:text-pink-500 bg-transparent">View Deals</Button>
                    </div>
                </div>
                <div className="relative">
                    <img src="bb.png" alt="" /*width={500} height={400} className="roundlg shadow-2xl"*/ />
                </div>
            </div>
        </div>
    </section>
  );
};

export default Hero;