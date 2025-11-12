import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";

const VerifyEmail = () => {
    const {token} = useParams()
    const [status, setStatus] = useState("Verifying...")
    const navigate = useNavigate()
    const verifyemail = async () => {
        try {
            const res = await axios.post(`http://localhost:8000/api/v1/user/verify`, {}, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            if (res.data.success){
                setStatus("Email Verified")
                setTimeout(() => {
                    navigate("/login")
                }, 3000);
            }
        } catch (error) {
            console.log(error);
            setStatus("Verification Failed.Please Try Again")
        }
    }
    useEffect(() => {
        verifyemail()
    }, [token])
    return (
        <div className="relative w-full h-[760px] overflow-hidden">
            <div className="min-h-screen flex justify-center items-center" style={{ backgroundColor: "#eb9433" }} >
                <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md text-center">
                    <h2 className="text-2xl font-semibold text-violet-700 mb-4 ">{status}</h2>
                </div>
            </div>
        </div>
    );
};

export default VerifyEmail;