import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { useDispatch, useSelector } from 'react-redux';
import { setUser } from "@/redux/userSlice";
import { clearCart } from '@/redux/cartSlice';

const Signup = () => {
    const { user } = useSelector((store) => store.user); // Check if user is logged in
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        password: ""
    });
    const navigate = useNavigate();
    const dispatch = useDispatch();

    // Password regex: at least 8 characters, 1 uppercase, 1 lowercase, 1 digit, 1 special character
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    // Email regex: basic email validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const submitHandler = async (e) => {
        e.preventDefault();

        // Validate email
        if (!emailRegex.test(formData.email)) {
            toast.error('Please enter a valid email address');
            return;
        }

        // Validate password
        if (!passwordRegex.test(formData.password)) {
            toast.error(
                'Password must be at least 8 characters long and include at least one uppercase letter, one lowercase letter, one digit, and one special character (@$!%*?&)'
            );
            return;
        }

        try {
            setLoading(true);
            const res = await axios.post(`http://localhost:8000/api/v1/user/register`, formData, {
                headers: {
                    "Content-Type": "application/json"
                }
            });
            if (res.data.success) {
                navigate('/verify');
                toast.success(res.data.message);
            }
        } catch (error) {
            console.error('Signup error:', error.response?.data, error.message);
            toast.error(error.response?.data?.message || 'Failed to sign up');
        } finally {
            setLoading(false);
        }
    };

    const logoutHandler = async () => {
        try {
            const accessToken = localStorage.getItem('accessToken');
            const res = await axios.post(
                'http://localhost:8000/api/v1/user/logout',
                {},
                {
                    headers: { Authorization: `Bearer ${accessToken}` },
                }
            );
            if (res.data.success) {
                dispatch(setUser(null));
                dispatch(clearCart());
                localStorage.removeItem('accessToken');
                toast.success(res.data.message);
                navigate('/');
            }
        } catch (error) {
            console.error('Logout error:', error.response?.data, error.message);
            toast.error(error.response?.data?.message || 'Failed to log out');
        }
    };

    // If user is logged in, show logout message
    if (user) {
        return (
            <div className="px-5 sm:px-0 flex justify-center items-center min-h-screen" style={{ backgroundColor: "#eb9433" }}>
                <Card className="w-full max-w-sm">
                    <CardHeader>
                        <CardTitle>Already Logged In</CardTitle>
                        <CardDescription>Please log out to access the signup page.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-gray-700">You are currently logged in as {user.firstName}.</p>
                    </CardContent>
                    <CardFooter>
                        <Button
                            onClick={logoutHandler}
                            className="w-full bg-orange-200 hover:bg-orange-100"
                        >
                            Log Out
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        );
    }

    // Otherwise, show signup form
    return (
        <div className="px-5 pt-10 md:pt-0 sm:px-0 flex justify-center items-center min-h-screen" style={{ backgroundColor: "#eb9433" }}>
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle>SignUp</CardTitle>
                    <CardDescription>
                        Fill the following fields
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submitHandler}>
                        <div className="flex flex-col gap-3">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="firstName">First Name</Label>
                                    <Input
                                        id="firstName"
                                        name="firstName"
                                        type="text"
                                        placeholder="First Name"
                                        required
                                        value={formData.firstName}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="lastName">Last Name</Label>
                                    <Input
                                        id="lastName"
                                        name="lastName"
                                        type="text"
                                        placeholder="Last Name"
                                        required
                                        value={formData.lastName}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    placeholder="m@example.com"
                                    required
                                    value={formData.email}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center">
                                    <Label htmlFor="password">Password</Label>
                                </div>
                                <div className="relative">
                                    <Input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        placeholder="Create Password"
                                        required
                                        value={formData.password}
                                        onChange={handleChange}
                                    />
                                    {showPassword ? (
                                        <EyeOff
                                            onClick={() => setShowPassword(false)}
                                            className="w-5 h-5 text-gray-700 absolute right-5 bottom-2"
                                        />
                                    ) : (
                                        <Eye
                                            onClick={() => setShowPassword(true)}
                                            className="w-5 h-5 text-gray-700 absolute right-5 bottom-2"
                                        />
                                    )}
                                </div>
                            </div>
                        </div>
                        <Button
                            type="submit"
                            className="w-full cursor-pointer bg-orange-200 hover:bg-orange-100 mt-4"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                    Signing Up...
                                </>
                            ) : (
                                'SignUp'
                            )}
                        </Button>
                    </form>
                </CardContent>
                <CardFooter className="flex-col gap-2">
                    <p className="text-gray-700 text-sm">
                        Have an account?{' '}
                        <Link to={'/login'} className='hover:underline cursor-pointer text-violet-800'>
                            Login
                        </Link>
                    </p>
                </CardFooter>
            </Card>
        </div>
    );
};

export default Signup;