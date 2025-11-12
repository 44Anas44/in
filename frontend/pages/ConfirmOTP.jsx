// src/pages/ConfirmOTP.jsx
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import axios from 'axios';

const ConfirmOTP = () => {
  const [otp, setOtp] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const email = location.state?.email;
  const isFreshRequest = searchParams.get('fresh') === 'true'; // Check for fresh navigation

  useEffect(() => {
    if (!email) {
      toast.error('Email not found. Please try again from the profile page.');
      navigate('/profile');
      return;
    }

    // Send OTP only on fresh navigation from Profile.jsx
    if (isFreshRequest && !isOtpSent) {
      const lastOtpSent = localStorage.getItem(`otpSent_${email}`);
      const now = Date.now();
      if (lastOtpSent && now - parseInt(lastOtpSent) < 60 * 1000) {
        console.log('OTP request skipped: recently sent for', email);
        setIsOtpSent(true);
        return;
      }

      sendOtpRequest();
    }
  }, [email, isFreshRequest, isOtpSent, navigate]);

  const sendOtpRequest = async () => {
    console.log('Sending OTP request for:', email);
    try {
      const res = await axios.post('http://localhost:8000/api/v1/user/forgot-password', { email });
      if (res.data.success) {
        localStorage.setItem(`otpSent_${email}`, Date.now().toString());
        toast.success(res.data.message || 'OTP sent to your email');
        setIsOtpSent(true);
      }
    } catch (error) {
      console.error('Request OTP error:', error.response?.data, error.message);
      toast.error(error.response?.data?.message || 'Failed to send OTP');
      navigate('/profile');
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    console.log('Verifying OTP:', otp);
    try {
      const res = await axios.post(`http://localhost:8000/api/v1/user/verify-otp/${email}`, { otp });
      if (res.data.success) {
        localStorage.removeItem(`otpSent_${email}`);
        toast.success('OTP verified successfully');
        navigate(`/change-password/${email}`);
      }
    } catch (error) {
      console.error('Verify OTP error:', error.response?.data, error.message);
      toast.error(error.response?.data?.message || 'Invalid OTP');
    }
  };

  return (
    <div className="px-5 sm:px-0 min-h-screen bg-pink-500 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
        <h1 className="text-2xl font-bold mb-6 text-center">Verify OTP</h1>
        {isOtpSent ? (
          <form onSubmit={handleVerifyOTP} className="space-y-4">
            <div>
              <Label className="block text-sm font-medium">OTP</Label>
              <Input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 mt-1"
                placeholder="Enter the OTP sent to your email"
                required
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-orange-200 hover:bg-orange-100 text-white font-semibold py-2 rounded-lg"
            >
              Verify OTP
            </Button>
          </form>
        ) : (
          <div className="space-y-4">
            <p className="text-center">Send OTP to {email}</p>
            <Button
              onClick={sendOtpRequest}
              className="w-full bg-orange-200 hover:bg-orange-100 text-white font-semibold py-2 rounded-lg"
            >
              Request OTP
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConfirmOTP;