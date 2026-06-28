'use client';

import React, { useEffect, useState } from 'react';
import { FiEdit2, FiPlus, FiSave, FiTrash2, FiX } from 'react-icons/fi';
import { useAdmin } from '@/contexts/AdminContext';

interface AdminWallet {
  id: string;
  name: string;
  walletAddress: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface WalletForm {
  name: string;
  walletAddress: string;
  isActive: boolean;
}

const EMPTY_FORM: WalletForm = {
  name: '',
  walletAddress: '',
  isActive: true,
};

const BFFWalletsManagement: React.FC = () => {
  const { adminPassword } = useAdmin();
  const [wallets, setWallets] = useState<AdminWallet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<WalletForm>(EMPTY_FORM);

  useEffect(() => {
    void fetchWallets();
  }, []);

  const getAdminHeader = () => ({
    'X-Admin-Password': adminPassword || sessionStorage.getItem('adminPassword') || '',
  });

  const fetchWallets = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/bff-wallets?all=true', {
        headers: getAdminHeader(),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch wallets');
      }

      const data = await response.json();
      setWallets(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData(EMPTY_FORM);
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (wallet: AdminWallet) => {
    setEditingId(wallet.id);
    setFormData({
      name: wallet.name,
      walletAddress: wallet.walletAddress,
      isActive: wallet.isActive,
    });
    setShowForm(true);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      setSaving(true);
      setError(null);

      const response = await fetch(editingId ? `/api/bff-wallets/${editingId}` : '/api/bff-wallets', {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAdminHeader(),
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || 'Failed to save wallet');
      }

      await fetchWallets();
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this wallet from the pinned list?')) {
      return;
    }

    try {
      setError(null);
      const response = await fetch(`/api/bff-wallets/${id}`, {
        method: 'DELETE',
        headers: getAdminHeader(),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || 'Failed to delete wallet');
      }

      await fetchWallets();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  if (loading) {
    return (
      <div className="admin-section">
        <h2>BFF Wallets</h2>
        <div className="loading-state">Loading wallets...</div>
      </div>
    );
  }

  return (
    <div className="admin-section">
      <div className="admin-header">
        <div>
          <h2>BFF Wallets</h2>
          <p className="admin-subtitle">Pinned wallets appear at the top of `/bff-wallets`.</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditingId(null);
            setFormData(EMPTY_FORM);
            setShowForm(true);
          }}
        >
          <FiPlus /> Add Wallet
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {showForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <form onSubmit={handleSubmit} className="update-form">
              <div className="form-header">
                <h3>{editingId ? 'Edit Wallet' : 'Add Wallet'}</h3>
                <button type="button" onClick={resetForm} className="btn-close">
                  <FiX />
                </button>
              </div>

              <div className="form-group">
                <label htmlFor="wallet-name">Name</label>
                <input
                  id="wallet-name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="wallet-address">Wallet Address</label>
                <input
                  id="wallet-address"
                  type="text"
                  value={formData.walletAddress}
                  onChange={(e) => setFormData({ ...formData, walletAddress: e.target.value })}
                  placeholder="0x..."
                  required
                />
              </div>

              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  />
                  Show on the public wallet page
                </label>
              </div>

              <div className="form-actions">
                <button type="button" onClick={resetForm} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  <FiSave /> {saving ? 'Saving...' : 'Save Wallet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="updates-list">
        {wallets.length === 0 ? (
          <div className="empty-state">
            <p>No pinned wallets yet.</p>
          </div>
        ) : (
          <div className="updates-grid">
            {wallets.map((wallet) => (
              <div key={wallet.id} className={`update-card ${wallet.isActive ? 'active' : 'inactive'}`}>
                <div className="update-header">
                  <div className="update-meta">
                    <span className={`update-type ${wallet.isActive ? 'feature' : 'general'}`}>
                      {wallet.isActive ? 'visible' : 'hidden'}
                    </span>
                    <span className="update-date">{new Date(wallet.updatedAt).toLocaleString()}</span>
                  </div>
                  <div className="update-actions">
                    <button
                      onClick={() => handleEdit(wallet)}
                      className="btn btn-sm btn-outline"
                      title="Edit"
                    >
                      <FiEdit2 />
                    </button>
                    <button
                      onClick={() => handleDelete(wallet.id)}
                      className="btn btn-sm btn-outline btn-danger"
                      title="Delete"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>

                <h3 className="update-title">{wallet.name}</h3>
                <p className="update-content" style={{ wordBreak: 'break-all', fontFamily: 'monospace' }}>
                  {wallet.walletAddress}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <style jsx>{`
        .admin-section {
          padding: 2rem;
          max-width: 1200px;
          margin: 0 auto;
        }

        .admin-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .admin-subtitle {
          margin: 0.35rem 0 0;
          color: #6b7280;
          font-size: 0.95rem;
        }

        .btn {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.6rem 1rem;
          border: none;
          border-radius: 0.5rem;
          cursor: pointer;
          font-size: 0.9rem;
          font-weight: 600;
          transition: all 0.2s ease;
        }

        .btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .btn-primary {
          background: #667eea;
          color: white;
        }

        .btn-primary:hover:not(:disabled) {
          background: #5a67d8;
        }

        .btn-secondary {
          background: #6b7280;
          color: white;
        }

        .btn-secondary:hover {
          background: #4b5563;
        }

        .btn-outline {
          background: white;
          border: 1px solid #d1d5db;
          color: #374151;
        }

        .btn-outline:hover {
          background: #f9fafb;
        }

        .btn-danger {
          color: #dc2626;
          border-color: #fca5a5;
        }

        .btn-danger:hover {
          background: #dc2626;
          color: white;
        }

        .btn-sm {
          padding: 0.4rem 0.65rem;
          font-size: 0.8rem;
        }

        .error-message {
          margin-bottom: 1rem;
          padding: 0.85rem 1rem;
          border-radius: 0.5rem;
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
        }

        .loading-state,
        .empty-state {
          padding: 3rem 1rem;
          text-align: center;
          color: #6b7280;
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 0.75rem;
        }

        .updates-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 1rem;
        }

        .update-card {
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 0.75rem;
          padding: 1rem;
          box-shadow: 0 6px 18px rgba(15, 23, 42, 0.05);
        }

        .update-card.inactive {
          opacity: 0.72;
        }

        .update-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .update-meta {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .update-type {
          display: inline-flex;
          align-items: center;
          width: fit-content;
          padding: 0.2rem 0.55rem;
          border-radius: 999px;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          background: #e5e7eb;
          color: #374151;
        }

        .update-type.feature {
          background: #dcfce7;
          color: #166534;
        }

        .update-date {
          color: #6b7280;
          font-size: 0.8rem;
        }

        .update-actions {
          display: flex;
          gap: 0.5rem;
        }

        .update-title {
          margin: 0 0 0.75rem;
          font-size: 1.05rem;
          color: #111827;
        }

        .update-content {
          margin: 0;
          color: #374151;
          line-height: 1.5;
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
          background: rgba(15, 23, 42, 0.45);
          z-index: 1000;
        }

        .modal-content {
          width: min(100%, 560px);
          background: white;
          border-radius: 1rem;
          box-shadow: 0 24px 60px rgba(15, 23, 42, 0.2);
          overflow: hidden;
        }

        .update-form {
          padding: 1.5rem;
        }

        .form-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.25rem;
        }

        .form-header h3 {
          margin: 0;
          color: #111827;
        }

        .btn-close {
          border: none;
          background: transparent;
          color: #6b7280;
          cursor: pointer;
          font-size: 1.2rem;
        }

        .form-group {
          margin-bottom: 1rem;
        }

        .form-group label {
          display: block;
          margin-bottom: 0.45rem;
          color: #374151;
          font-weight: 600;
        }

        .form-group input {
          width: 100%;
          padding: 0.7rem 0.8rem;
          border: 1px solid #d1d5db;
          border-radius: 0.5rem;
          font-size: 0.95rem;
        }

        .form-group input:focus {
          outline: none;
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.12);
        }

        .checkbox-label {
          display: flex !important;
          align-items: center;
          gap: 0.65rem;
        }

        .checkbox-label input {
          width: auto;
          margin: 0;
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 0.75rem;
          margin-top: 1.5rem;
        }

        @media (max-width: 768px) {
          .admin-section {
            padding: 1rem;
          }

          .admin-header {
            flex-direction: column;
            align-items: stretch;
          }

          .update-header {
            flex-direction: column;
          }

          .update-actions,
          .form-actions {
            width: 100%;
          }

          .form-actions .btn,
          .update-actions .btn {
            justify-content: center;
            flex: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default BFFWalletsManagement;
