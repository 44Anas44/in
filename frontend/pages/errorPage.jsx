// src/components/ui/ErrorPage.jsx
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle} from '../src/components/ui/card';
import { useNavigate } from 'react-router-dom';

const ErrorPage = () => {
  const navigate = useNavigate();

  return (
    <div className=" px-5 sm:px-0 flex justify-center items-center min-h-screen bg-pink-500">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-orange-200">ERROR 404: Page Not Found</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 mb-4">
            Oops! The page you're looking for doesn't exist or an error occurred.
          </p>
          <Button
            onClick={() => navigate('/')}
            className="w-full bg-orange-200 hover:bg-orange-100 text-white"
          >
            Go Back Home
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default ErrorPage;