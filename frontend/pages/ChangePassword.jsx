// src/pages/ChangePassword.jsx
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import axios from 'axios';

const ChangePassword = () => {
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const { email } = useParams();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log('newPassword:', newPassword, 'confirmPassword:', confirmPassword); // Debug
        if (newPassword !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        } else {
            try {
                const res = await axios.post(`http://localhost:8000/api/v1/user/change-password/${email}`, {
                    newPassword, confirmPassword
                });
                if (res.data.success) {
                    toast.success('Password updated successfully');
                    navigate('/login');
                }
            } catch (error) {
                console.error('Change password error:', error.response?.data, error.message);
                toast.error(error.response?.data?.message || 'Failed to update password');
            }
        }
    };

    return (
        <div className="px-5 sm:px-0 min-h-screen bg-pink-500 flex items-center justify-center">
            <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
                <h1 className="text-2xl font-bold mb-6 text-center">Change Password</h1>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <Label className="block text-sm font-medium">New Password</Label>
                        <Input
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full border rounded-lg px-3 py-2 mt-1"
                            placeholder="Enter new password"
                            required
                        />
                    </div>
                    <div>
                        <Label className="block text-sm font-medium">Confirm Password</Label>
                        <Input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full border rounded-lg px-3 py-2 mt-1"
                            placeholder="Confirm new password"
                            required
                        />
                    </div>
                    <Button
                        onClick={() => {
                            console.log('Navigating to confirm-otp with email:', user.email);
                            navigate(`/confirm-otp?fresh=true`, { state: { email: user.email } });
                        }}
                        className="mt-4 w-full bg-orange-200 hover:bg-orange-100 text-white font-semibold py-2 rounded-lg"
                    >
                        Change Password
                    </Button>
                </form>
            </div>
        </div>
    );
};

export default ChangePassword;