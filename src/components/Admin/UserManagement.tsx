'use client';

import React, { useState, useEffect } from 'react';
import { useAdmin } from '@/contexts/AdminContext';
import './UserManagement.css';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  isFundation: boolean;
  phone: string | null;
  createdAt: string;
  updatedAt: string;
}

const UserManagement: React.FC = () => {
  const { adminPassword, isAdmin, logout } = useAdmin();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [updateStatus, setUpdateStatus] = useState<{ id: string; message: string; isError: boolean } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchUsers = async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await fetch(`${window.location.origin}/api/admin/users`, {
        headers: {
          'X-Admin-Password': adminPassword
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }

      const data = await response.json();
      console.log('Fetched users data:', data);
      setUsers(data.users || []);
      
      // If no users are returned but we have data, check if it needs to be parsed
      if (data && (!data.users || data.users.length === 0) && data.toString().includes('users')) {
        try {
          // Sometimes the response might come as a stringified JSON
          const parsedData = typeof data === 'string' ? JSON.parse(data) : data;
          console.log('Parsed users data:', parsedData);
          if (parsedData.users && Array.isArray(parsedData.users)) {
            setUsers(parsedData.users);
          }
        } catch (e) {
          console.error('Failed to parse users data:', e);
        }
      }
    } catch (err) {
      console.error('Error fetching users:', err);
      setError('Failed to load users. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchUsers();
    }
  }, [isAdmin, adminPassword]);

  const handleToggleFundation = async (userId: string, currentStatus: boolean) => {
    try {
      const response = await fetch(`${window.location.origin}/api/admin/users`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Password': adminPassword
        },
        body: JSON.stringify({
          userId,
          isFundation: !currentStatus
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update user');
      }

      const data = await response.json();
      
      // Update the local state
      setUsers(users.map(user => 
        user.id === userId ? { ...user, isFundation: data.user.isFundation } : user
      ));

      // Show success message
      setUpdateStatus({
        id: userId,
        message: `Successfully ${data.user.isFundation ? 'approved' : 'unapproved'} foundation status`,
        isError: false
      });

      // Clear the status after 3 seconds
      setTimeout(() => setUpdateStatus(null), 3000);
    } catch (err) {
      console.error('Error updating user:', err);
      
      // Show error message
      setUpdateStatus({
        id: userId,
        message: 'Failed to update user status',
        isError: true
      });

      // Clear the error after 3 seconds
      setTimeout(() => setUpdateStatus(null), 3000);
    }
  };

  const filteredUsers = users.filter(user => 
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())
  );
  

  if (!isAdmin) {
    return null; // Don't render anything if not admin
  }

  const [showRawData, setShowRawData] = useState(false);

  return (
    <div className="user-management-container">
      <div className="user-management-header">
        <h1>User Management</h1>
        <div className="header-actions">
          <button 
            className="debug-button"
            onClick={() => setShowRawData(!showRawData)}
            style={{ marginRight: '10px', background: '#555' }}
          >
            {showRawData ? 'Hide Raw Data' : 'Show Raw Data'}
          </button>
          <button className="logout-button" onClick={logout}>Logout</button>
        </div>
      </div>

      <div className="search-container">
        <input
          type="text"
          placeholder="Search by name or email"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
      </div>

      {/* Raw data display for debugging */}
      {showRawData && (
        <div className="raw-data-container" style={{ 
          padding: '15px', 
          background: '#f5f5f5', 
          border: '1px solid #ddd',
          borderRadius: '4px',
          marginBottom: '20px',
          overflow: 'auto'
        }}>
          <h3>Raw Users Data:</h3>
          <pre style={{ whiteSpace: 'pre-wrap' }}>
            {JSON.stringify(users, null, 2)}
          </pre>
          <div style={{ marginTop: '15px' }}>
            <button onClick={fetchUsers} className="reload-button">
              Reload Data
            </button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="loading-indicator">Loading users...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <div className="users-table-container">
          <table className="users-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Created</th>
                <th>Foundation Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="no-results">
                    {users.length > 0 
                      ? 'No matching users found. Try clearing the search.'
                      : 'No users found in the database. This could be an issue with fetching user data.'}
                  </td>
                </tr>
              ) : (
                filteredUsers.map(user => (
                  <tr key={user.id}>
                    <td data-label="Name">{user.firstName} {user.lastName}</td>
                    <td data-label="Email">{user.email}</td>
                    <td data-label="Phone">{user.phone || '-'}</td>
                    <td data-label="Created">{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td data-label="Foundation Status" className={user.isFundation ? 'status-approved' : 'status-pending'}>
                      {user.isFundation ? 'Approved' : 'Pending'}
                    </td>
                    <td data-label="Actions">
                      <button 
                        className={`toggle-button ${user.isFundation ? 'unapprove' : 'approve'}`}
                        onClick={() => handleToggleFundation(user.id, user.isFundation)}
                      >
                        {user.isFundation ? 'Unapprove' : 'Approve'} Foundation
                      </button>
                      
                      {updateStatus && updateStatus.id === user.id && (
                        <div className={`status-message ${updateStatus.isError ? 'error' : 'success'}`}>
                          {updateStatus.message}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default UserManagement;