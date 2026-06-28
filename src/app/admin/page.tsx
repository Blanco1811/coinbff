'use client';

import React, { useState } from 'react';
import { AdminProvider } from '@/contexts/AdminContext';
import AdminLoginForm from '@/components/Admin/AdminLoginForm';
import UserManagement from '@/components/Admin/UserManagement';
import UpdatesManagement from '@/components/Admin/UpdatesManagement';
import CampaignsManagement from '@/components/Admin/CampaignsManagement';
import HomepageShowcaseManagement from '@/components/Admin/HomepageShowcaseManagement';
import BFFWalletsManagement from '@/components/Admin/BFFWalletsManagement';
import { useAdmin } from '@/contexts/AdminContext';

function AdminContent() {
  const { isAdmin, isLoading, adminPassword } = useAdmin();
  const [debugMode, setDebugMode] = useState(false);
  const [activeTab, setActiveTab] = useState('users');

  // Toggle debug mode with double-click in the top-right corner
  const toggleDebugMode = () => {
    setDebugMode(!debugMode);
  };

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="admin-page" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <div>Loading...</div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="admin-page">
        <div
          style={{ position: 'absolute', top: 5, right: 5, width: 20, height: 20, cursor: 'pointer' }}
          onDoubleClick={toggleDebugMode}
        />
        <AdminLoginForm />
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div 
        style={{ position: 'absolute', top: 5, right: 5, width: 20, height: 20, cursor: 'pointer' }}
        onDoubleClick={toggleDebugMode}
      />
      
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <div className="admin-tabs">
          <button 
            className={`tab ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            Users
          </button>
          <button 
            className={`tab ${activeTab === 'updates' ? 'active' : ''}`}
            onClick={() => setActiveTab('updates')}
          >
            Updates
          </button>
          <button
            className={`tab ${activeTab === 'homepage' ? 'active' : ''}`}
            onClick={() => setActiveTab('homepage')}
          >
            Homepage
          </button>
          <button
            className={`tab ${activeTab === 'wallets' ? 'active' : ''}`}
            onClick={() => setActiveTab('wallets')}
          >
            Wallets
          </button>
          <button 
            className={`tab ${activeTab === 'campaigns' ? 'active' : ''}`}
            onClick={() => setActiveTab('campaigns')}
          >
            Campaigns
          </button>
        </div>
      </div>

      <div className="admin-content">
        {activeTab === 'users' && <UserManagement />}
        {activeTab === 'updates' && <UpdatesManagement />}
        {activeTab === 'homepage' && <HomepageShowcaseManagement />}
        {activeTab === 'wallets' && <BFFWalletsManagement />}
        {activeTab === 'campaigns' && <CampaignsManagement />}
      </div>
      
      {/* Debug information, only visible in debug mode */}
      {debugMode && (
        <div style={{ 
          position: 'fixed', 
          bottom: 0, 
          right: 0, 
          background: 'rgba(0,0,0,0.8)', 
          color: 'white', 
          padding: '10px',
          fontSize: '12px',
          maxWidth: '400px',
          maxHeight: '50vh',
          overflowY: 'auto',
          zIndex: 9999,
          width: window.innerWidth < 600 ? '100%' : 'auto'
        }}>
          <h4>Debug Info</h4>
          <p>isAdmin: {String(isAdmin)}</p>
          <p>adminPassword: {adminPassword ? `${adminPassword.slice(0, 3)}...` : 'none'}</p>
          <p>
            <button onClick={() => {
              // Test fetching users directly
              fetch(`${window.location.origin}/api/admin/users`, {
                headers: {
                  'X-Admin-Password': adminPassword || 'admin-secret-2025'
                }
              })
              .then(res => res.json())
              .then(data => {
                console.log('Debug fetch users result:', data);
                alert(`Fetched ${data.users?.length || 0} users\n${JSON.stringify(data, null, 2).slice(0, 200)}...`);
              })
              .catch(err => {
                console.error('Debug fetch error:', err);
                alert(`Error: ${err.message}`);
              });
            }}>
              Test Fetch Users
            </button>
          </p>
        </div>
      )}
      
      <style jsx>{`
        .admin-page {
          min-height: 100vh;
          background: #f8f9fa;
        }
        
        .admin-header {
          background: white;
          border-bottom: 1px solid #dee2e6;
          padding: 1rem 2rem;
          position: sticky;
          top: 0;
          z-index: 100;
        }
        
        .admin-header h1 {
          margin: 0 0 1rem 0;
          color: #1a1a1a;
          font-size: 1.5rem;
        }
        
        .admin-tabs {
          display: flex;
          gap: 0.5rem;
        }
        
        .tab {
          padding: 0.5rem 1rem;
          border: 1px solid #dee2e6;
          background: white;
          color: #6c757d;
          cursor: pointer;
          border-radius: 0.375rem;
          font-size: 0.875rem;
          font-weight: 500;
          transition: all 0.2s;
        }
        
        .tab:hover {
          background: #f8f9fa;
          color: #495057;
        }
        
        .tab.active {
          background: #667eea;
          color: white;
          border-color: #667eea;
        }
        
        .admin-content {
          flex: 1;
          padding: 0;
        }
        
        @media (max-width: 768px) {
          .admin-header {
            padding: 1rem;
          }
          
          .admin-header h1 {
            font-size: 1.25rem;
          }
          
          .admin-tabs {
            flex-direction: column;
            gap: 0.25rem;
          }
          
          .tab {
            text-align: center;
          }
        }
      `}</style>
    </div>
  );
}

export default function AdminPage() {
  return (
    <AdminProvider>
      <AdminContent />
    </AdminProvider>
  );
}
