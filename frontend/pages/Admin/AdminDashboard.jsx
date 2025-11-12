// src/pages/Admin/AdminDashboard.jsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  BarChart3,
  ShoppingBag,
  Users,
  TrendingUp,
  DollarSign,
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOrders: 0,
    monthlyRevenue: 0,
    avgOrderValue: 0,
  });
  const [topOrderedProducts, setTopOrderedProducts] = useState([]);
  const [topCartProducts, setTopCartProducts] = useState([]); // Fixed typo
  const [monthlySales, setMonthlySales] = useState([]);
  const [topBrands, setTopBrands] = useState([]);
  const [topCategories, setTopCategories] = useState([]);
  const [userGrowth, setUserGrowth] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      const accessToken = localStorage.getItem('accessToken');
      try {
        const res = await axios.get('http://localhost:8000/api/v1/admin/dashboard/stats', {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (res.data.success) {
          setStats(res.data.stats);
          setTopOrderedProducts(res.data.topOrderedProducts || []);
          setTopCartProducts(res.data.topCartProducts || []);
          setMonthlySales(res.data.monthlySales || []);
          setTopBrands(res.data.topBrands || []);
          setTopCategories(res.data.topCategories || []);
          setUserGrowth(res.data.userGrowth || []);
        }
      } catch (error) {
        console.error('Dashboard fetch error:', error);
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading dashboard...</div>;
  }

  // Chart data helpers
  const getBarChartData = (labels, data, title) => ({
    labels: labels || [],
    datasets: [
      {
        label: title,
        data: data || [],
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 1,
      },
    ],
  });

  const getLineChartData = (labels, data, title) => ({
    labels: labels || [],
    datasets: [
      {
        label: title,
        data: data || [],
        borderColor: 'rgba(59, 130, 246, 1)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
      },
    ],
  });

  const options = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Chart Title' },
    },
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalOrders}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.monthlyRevenue.toFixed(2)} DT</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Order Value</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgOrderValue.toFixed(2)} DT</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Most Ordered Products */}
        <Card>
          <CardHeader>
            <CardTitle>Top 5 Most Ordered Products</CardTitle>
          </CardHeader>
          <CardContent>
            <Bar
              data={getBarChartData(
                topOrderedProducts.map(p => p.productName.slice(0, 10) + '...'),
                topOrderedProducts.map(p => p.totalQuantity),
                'Quantity'
              )}
              options={{ ...options, indexAxis: 'y' }} // Horizontal bar
            />
          </CardContent>
        </Card>

        {/* Most Added to Cart */}
        <Card>
          <CardHeader>
            <CardTitle>Top 5 Most Added to Cart</CardTitle>
          </CardHeader>
          <CardContent>
            <Bar
              data={getBarChartData(
                topCartProducts.map(p => p.productName.slice(0, 10) + '...'),
                topCartProducts.map(p => p.addCount),
                'Add Count'
              )}
              options={{ ...options, indexAxis: 'y' }}
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Sales */}
        <Card>
          <CardHeader>
            <CardTitle>Sales Trend (Last 6 Months)</CardTitle>
          </CardHeader>
          <CardContent>
            <Line
              data={getLineChartData(
                monthlySales.map(m => m.month),
                monthlySales.map(m => m.revenue),
                'Revenue'
              )}
              options={options}
            />
          </CardContent>
        </Card>

        {/* User Growth */}
        <Card>
          <CardHeader>
            <CardTitle>User Growth (Last 6 Months)</CardTitle>
          </CardHeader>
          <CardContent>
            <Line
              data={getLineChartData(
                userGrowth.map(u => u.month),
                userGrowth.map(u => u.newUsers),
                'New Users'
              )}
              options={options}
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Brands by Sales */}
        <Card>
          <CardHeader>
            <CardTitle>Top 5 Brands by Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <Bar
              data={getBarChartData(
                topBrands.map(b => b.brandName),
                topBrands.map(b => b.totalRevenue),
                'Revenue'
              )}
              options={{ ...options, indexAxis: 'y' }}
            />
          </CardContent>
        </Card>

        {/* Top Categories by Sales */}
        <Card>
          <CardHeader>
            <CardTitle>Top 5 Categories by Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <Bar
              data={getBarChartData(
                topCategories.map(c => c.categoryName),
                topCategories.map(c => c.totalRevenue),
                'Revenue'
              )}
              options={{ ...options, indexAxis: 'y' }}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;