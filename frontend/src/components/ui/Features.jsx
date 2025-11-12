import React from "react";
import { Button } from "./button";
import { Headphones, Shield, Truck } from "lucide-react";
const Features = () => {

    return (
        <section className="bg-pink-200 py-12 bg-muted/50">
  <div className="max-w-7xl mx-auto px-4">
    <div className="grid md:grid-cols-3 gap-8 flex flex-col">
      <div className="flex flex-col items-center space-y-4 p-4 bg-white rounded-lg sm:w-full">
        <div className="h-12 w-12 bg-pink-100 rounded-full flex items-center justify-center">
          <Truck className="h-6 w-6 text-pink-400" />
        </div>
        <div className="text-center">
          <h3 className="font-semibold">Free Shipping</h3>
          <p className="text-muted-foreground">on orders over $50</p>
        </div>
      </div>
      <div className="flex flex-col items-center space-y-4 p-4 bg-white rounded-lg">
        <div className="h-12 w-12 bg-pink-100 rounded-full flex items-center justify-center">
          <Shield className="h-6 w-6 text-pink-400" />
        </div>
        <div className="text-center">
          <h3 className="font-semibold">Secure Payment</h3>
          <p className="text-muted-foreground">100% secure transactions</p>
        </div>
      </div>
      <div className="flex flex-col items-center space-y-4 p-4 bg-white rounded-lg">
        <div className="h-12 w-12 bg-pink-100 rounded-full flex items-center justify-center">
          <Headphones className="h-6 w-6 text-pink-400" />
        </div>
        <div className="text-center">
          <h3 className="font-semibold">24/7 Support</h3>
          <p className="text-muted-foreground">Always here to help</p>
        </div>
      </div>
    </div>
  </div>
</section>
    );
};

export default Features;