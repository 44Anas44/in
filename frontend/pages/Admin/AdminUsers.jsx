// src/pages/Admin/AdminUsers.jsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { UserCheck, UserX, Trash, Shield } from 'lucide-react';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchUsers = async () => {
    const accessToken = localStorage.getItem('accessToken');
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:8000/api/v1/user/all-users', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.data.success) {
        setUsers(res.data.users);
        setFilteredUsers(res.data.users);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    const filtered = users.filter((user) =>
      `${user.firstName} ${user.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredUsers(filtered);
  }, [search, users]);

  const handleUnverify = async (userId) => {
    const accessToken = localStorage.getItem('accessToken');
    try {
      const res = await axios.put(`http://localhost:8000/api/v1/user/${userId}/unverify`, {}, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.data.success) {
        toast.success('User unverified');
        fetchUsers();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unverify failed');
    }
  };

  const handleDelete = async (userId) => {
    const accessToken = localStorage.getItem('accessToken');
    try {
      const res = await axios.delete(`http://localhost:8000/api/v1/user/${userId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.data.success) {
        toast.success('User deleted');
        fetchUsers();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  const handleToggleRole = async (userId, currentRole) => {
    const accessToken = localStorage.getItem('accessToken');
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      const res = await axios.put(`http://localhost:8000/api/v1/user/update/${userId}`, { role: newRole }, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.data.success) {
        toast.success(`Role changed to ${newRole}`);
        fetchUsers();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Role change failed');
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Users</h2>
        <Input
          placeholder="Search by name or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-64"
        />
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-20">Image</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Verified</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredUsers.map((user) => (
            <TableRow key={user._id}>
              <TableCell>
                <img
                  src={user.profilePic || 'https://via.placeholder.com/50'}
                  alt={`${user.firstName} ${user.lastName}`}
                  className="w-12 h-12 object-contain rounded-full"
                />
              </TableCell>
              <TableCell>{`${user.firstName} ${user.lastName}`}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>{user.role}</TableCell>
              <TableCell>{user.isVerified ? 'Yes' : 'No'}</TableCell>
              <TableCell className="flex gap-2">
                <Button variant="ghost" onClick={() => handleUnverify(user._id)} disabled={!user.isVerified}>
                  <UserX className="h-4 w-4" />
                </Button>
                <Button variant="ghost" onClick={() => handleDelete(user._id)}>
                  <Trash className="h-4 w-4" />
                </Button>
                <Button variant="ghost" onClick={() => handleToggleRole(user._id, user.role)}>
                  <Shield className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {filteredUsers.length === 0 && <p className="mt-4 text-gray-500">No users found.</p>}
    </div>
  );
};

export default AdminUsers;