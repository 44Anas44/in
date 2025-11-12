import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";

const Verify = () => {
  return (
    <div className="relative w-full h-[760px] overflow-hidden">
        <div className="min-h-screen flex justify-center items-center" style={{backgroundColor: "#eb9433"}} >
            <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md text-center">
                <h2 className="text-2xl font-semibold text-violet-700 mb-4 ">Check Your Email</h2>
                <p className="text-gray-400 text-sm">We have sent you an email to verify your account.Pleae check your inbox for the verification link</p>
            </div>
        </div>
    </div>
    );
};

export default Verify;