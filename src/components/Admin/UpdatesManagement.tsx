'use client';

import React, { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiEye, FiEyeOff, FiSave, FiX } from 'react-icons/fi';

interface Update {
  id: string;
  title: string;
  content: string;
  type: string;
  isActive: boolean;
  priority: number;
  createdAt: string;
  updatedAt: string;
}

interface UpdateForm {
  title: string;
  content: string;
  type: string;
  isActive: boolean;
  priority: number;
}

const UpdatesManagement: React.FC = () => {
  const [updates, setUpdates] = useState<Update[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<UpdateForm>({
    title: '',
    content: '',
    type: 'general',
    isActive: true,
    priority: 0
  });

  useEffect(() => {
    fetchUpdates();
  }, []);

  const fetchUpdates = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/updates');
      if (!response.ok) {
        throw new Error('Failed to fetch updates');
      }
      const data = await response.json();
      setUpdates(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingId ? `/api/updates/${editingId}` : '/api/updates';
      const method = editingId ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Password': sessionStorage.getItem('adminPassword') || ''
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error('Failed to save update');
      }

      await fetchUpdates();
      resetForm();
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const handleEdit = (update: Update) => {
    setFormData({
      title: update.title,
      content: update.content,
      type: update.type,
      isActive: update.isActive,
      priority: update.priority
    });
    setEditingId(update.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this update?')) return;
    
    try {
      const response = await fetch(`/api/updates/${id}`, {
        method: 'DELETE',
        headers: {
          'X-Admin-Password': sessionStorage.getItem('adminPassword') || ''
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete update');
      }

      await fetchUpdates();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      type: 'general',
      isActive: true,
      priority: 0
    });
    setEditingId(null);
    setError(null);
  };

  const handleCancel = () => {
    resetForm();
    setShowForm(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="admin-section">
        <h2>Updates Management</h2>
        <div className="loading-spinner">Loading updates...</div>
      </div>
    );
  }

  return (
    <div className="admin-section">
      <div className="admin-header">
        <h2>Updates Management</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowForm(true)}
        >
          <FiPlus /> Add New Update
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {showForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <form onSubmit={handleSubmit} className="update-form">
              <div className="form-header">
                <h3>{editingId ? 'Edit Update' : 'Add New Update'}</h3>
                <button type="button" onClick={handleCancel} className="btn-close">
                  <FiX />
                </button>
              </div>

              <div className="form-group">
                <label htmlFor="title">Title</label>
                <input
                  type="text"
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="content">Content</label>
                <textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  rows={4}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="type">Type</label>
                  <select
                    id="type"
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  >
                    <option value="general">General</option>
                    <option value="announcement">Announcement</option>
                    <option value="feature">Feature</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="priority">Priority</label>
                  <input
                    type="number"
                    id="priority"
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
                    min="0"
                    max="100"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  />
                  Active (visible to users)
                </label>
              </div>

              <div className="form-actions">
                <button type="button" onClick={handleCancel} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <FiSave /> Save Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="updates-list">
        {updates.length === 0 ? (
          <div className="empty-state">
            <p>No updates found. Create your first update to get started.</p>
          </div>
        ) : (
          <div className="updates-grid">
            {updates.map((update) => (
              <div key={update.id} className={`update-card ${update.isActive ? 'active' : 'inactive'}`}>
                <div className="update-header">
                  <div className="update-meta">
                    <span className={`update-type ${update.type}`}>{update.type}</span>
                    <span className="update-date">{formatDate(update.createdAt)}</span>
                  </div>
                  <div className="update-actions">
                    <button
                      onClick={() => handleEdit(update)}
                      className="btn btn-sm btn-outline"
                      title="Edit"
                    >
                      <FiEdit2 />
                    </button>
                    <button
                      onClick={() => handleDelete(update.id)}
                      className="btn btn-sm btn-outline btn-danger"
                      title="Delete"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
                
                <h3 className="update-title">{update.title}</h3>
                <p className="update-content">{update.content}</p>
                
                <div className="update-footer">
                  <div className="update-status">
                    {update.isActive ? (
                      <>
                        <FiEye className="status-icon" />
                        <span>Visible</span>
                      </>
                    ) : (
                      <>
                        <FiEyeOff className="status-icon" />
                        <span>Hidden</span>
                      </>
                    )}
                  </div>
                  <div className="update-priority">
                    Priority: {update.priority}
                  </div>
                </div>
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
          margin-bottom: 2rem;
        }

        .admin-header h2 {
          margin: 0;
          color: #1a1a1a;
        }

        .btn {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          border: none;
          border-radius: 0.375rem;
          cursor: pointer;
          font-size: 0.875rem;
          font-weight: 500;
          transition: all 0.2s;
        }

        .btn-primary {
          background: #667eea;
          color: white;
        }

        .btn-primary:hover {
          background: #5a67d8;
        }

        .btn-secondary {
          background: #6c757d;
          color: white;
        }

        .btn-secondary:hover {
          background: #5a6268;
        }

        .btn-outline {
          background: transparent;
          border: 1px solid #dee2e6;
          color: #495057;
        }

        .btn-outline:hover {
          background: #f8f9fa;
        }

        .btn-danger {
          color: #dc3545;
          border-color: #dc3545;
        }

        .btn-danger:hover {
          background: #dc3545;
          color: white;
        }

        .btn-sm {
          padding: 0.25rem 0.5rem;
          font-size: 0.75rem;
        }

        .btn-close {
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          color: #6c757d;
        }

        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .modal-content {
          background: white;
          border-radius: 0.5rem;
          padding: 0;
          max-width: 600px;
          width: 90%;
          max-height: 90vh;
          overflow-y: auto;
        }

        .update-form {
          padding: 2rem;
        }

        .form-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .form-header h3 {
          margin: 0;
          color: #1a1a1a;
        }

        .form-group {
          margin-bottom: 1rem;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        .form-group label {
          display: block;
          margin-bottom: 0.5rem;
          color: #374151;
          font-weight: 500;
        }

        .form-group input,
        .form-group textarea,
        .form-group select {
          width: 100%;
          padding: 0.5rem;
          border: 1px solid #d1d5db;
          border-radius: 0.375rem;
          font-size: 0.875rem;
        }

        .form-group input:focus,
        .form-group textarea:focus,
        .form-group select:focus {
          outline: none;
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
        }

        .checkbox-label input {
          width: auto;
        }

        .form-actions {
          display: flex;
          gap: 1rem;
          justify-content: flex-end;
          margin-top: 1.5rem;
        }

        .error-message {
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #dc2626;
          padding: 0.75rem;
          border-radius: 0.375rem;
          margin-bottom: 1rem;
        }

        .loading-spinner {
          text-align: center;
          padding: 2rem;
          color: #6c757d;
        }

        .empty-state {
          text-align: center;
          padding: 3rem;
          color: #6c757d;
        }

        .updates-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 1.5rem;
        }

        .update-card {
          border: 1px solid #dee2e6;
          border-radius: 0.5rem;
          padding: 1.5rem;
          background: white;
        }

        .update-card.inactive {
          opacity: 0.6;
          border-color: #fca5a5;
        }

        .update-header {
          display: flex;
          justify-content: space-between;
          align-items: start;
          margin-bottom: 1rem;
        }

        .update-meta {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .update-type {
          font-size: 0.75rem;
          font-weight: 500;
          padding: 0.25rem 0.5rem;
          border-radius: 0.25rem;
          text-transform: uppercase;
        }

        .update-type.general {
          background: #e5e7eb;
          color: #374151;
        }

        .update-type.announcement {
          background: #fee2e2;
          color: #dc2626;
        }

        .update-type.feature {
          background: #d1fae5;
          color: #059669;
        }

        .update-date {
          font-size: 0.75rem;
          color: #6c757d;
        }

        .update-actions {
          display: flex;
          gap: 0.5rem;
        }

        .update-title {
          font-size: 1.125rem;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 0.5rem;
        }

        .update-content {
          color: #4b5563;
          line-height: 1.5;
          margin-bottom: 1rem;
        }

        .update-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.75rem;
          color: #6c757d;
        }

        .update-status {
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }

        .status-icon {
          font-size: 0.875rem;
        }

        @media (max-width: 768px) {
          .admin-header {
            flex-direction: column;
            gap: 1rem;
            align-items: stretch;
          }

          .form-row {
            grid-template-columns: 1fr;
          }

          .updates-grid {
            grid-template-columns: 1fr;
          }

          .update-header {
            flex-direction: column;
            gap: 0.5rem;
          }

          .update-actions {
            justify-content: flex-start;
          }
        }
      `}</style>
    </div>
  );
};

export default UpdatesManagement;