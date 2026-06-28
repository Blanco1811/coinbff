'use client';

import React, { useEffect, useState } from 'react';
import { FiPlus, FiSave, FiTrash2 } from 'react-icons/fi';
import { useAdmin } from '@/contexts/AdminContext';

interface ShowcaseItem {
  id: string;
  title: string;
  content: string;
  label: string;
  isActive: boolean;
  priority: number;
}

interface ShowcaseConfig {
  title: string;
  subtitle: string;
  badge: string;
  marketingBadge: string;
  marketingTitle: string;
  marketingSubtitle: string;
  items: ShowcaseItem[];
}

const createDefaultItem = (): ShowcaseItem => ({
  id: typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `item-${Date.now()}`,
  title: 'New Placeholder Item',
  content: 'Write a short message that explains what this block should communicate to visitors.',
  label: 'Placeholder',
  isActive: true,
  priority: 0
});

const HomepageShowcaseManagement: React.FC = () => {
  const { adminPassword } = useAdmin();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [config, setConfig] = useState<ShowcaseConfig>({
    title: '',
    subtitle: '',
    badge: '',
    marketingBadge: '',
    marketingTitle: '',
    marketingSubtitle: '',
    items: []
  });

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/homepage-showcase?all=true', {
        headers: {
          'X-Admin-Password': adminPassword || sessionStorage.getItem('adminPassword') || ''
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch homepage section');
      }

      const data = await response.json();
      setConfig(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const saveConfig = async () => {
    try {
      setSaving(true);
      setError(null);
      setStatus(null);

      const response = await fetch('/api/homepage-showcase', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Password': adminPassword || sessionStorage.getItem('adminPassword') || ''
        },
        body: JSON.stringify(config)
      });

      if (!response.ok) {
        throw new Error('Failed to save homepage section');
      }

      const data = await response.json();
      setConfig(data);
      setStatus('Homepage section saved successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setSaving(false);
    }
  };

  const updateItem = (id: string, field: keyof ShowcaseItem, value: string | number | boolean) => {
    setConfig((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    }));
  };

  const addItem = () => {
    setConfig((prev) => ({
      ...prev,
      items: [createDefaultItem(), ...prev.items]
    }));
  };

  const removeItem = (id: string) => {
    if (!confirm('Delete this item?')) {
      return;
    }

    setConfig((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id)
    }));
  };

  if (loading) {
    return (
      <div className="admin-section">
        <h2>Homepage Section</h2>
        <div className="loading-state">Loading...</div>
      </div>
    );
  }

  return (
    <div className="admin-section">
      <div className="admin-header">
        <h2>Homepage Section</h2>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={addItem}>
            <FiPlus />
            Add Item
          </button>
          <button className="btn btn-primary" onClick={saveConfig} disabled={saving}>
            <FiSave />
            {saving ? 'Saving...' : 'Save Section'}
          </button>
        </div>
      </div>

      {error && <div className="alert error">{error}</div>}
      {status && <div className="alert success">{status}</div>}

      <div className="card">
        <h3>Section Settings</h3>
        <div className="fields-grid">
          <label>
            Title
            <input
              type="text"
              value={config.title}
              onChange={(e) => setConfig({ ...config, title: e.target.value })}
            />
          </label>
          <label>
            Badge
            <input
              type="text"
              value={config.badge}
              onChange={(e) => setConfig({ ...config, badge: e.target.value })}
            />
          </label>
          <label className="full-width">
            Subtitle
            <textarea
              rows={3}
              value={config.subtitle}
              onChange={(e) => setConfig({ ...config, subtitle: e.target.value })}
            />
          </label>
        </div>
      </div>

      <div className="card">
        <h3>Marketing Tools Section</h3>
        <div className="fields-grid">
          <label>
            Marketing Title
            <input
              type="text"
              value={config.marketingTitle}
              onChange={(e) => setConfig({ ...config, marketingTitle: e.target.value })}
            />
          </label>
          <label>
            Marketing Badge
            <input
              type="text"
              value={config.marketingBadge}
              onChange={(e) => setConfig({ ...config, marketingBadge: e.target.value })}
            />
          </label>
          <label className="full-width">
            Marketing Description
            <textarea
              rows={4}
              value={config.marketingSubtitle}
              onChange={(e) => setConfig({ ...config, marketingSubtitle: e.target.value })}
            />
          </label>
        </div>
      </div>

      <div className="items-list">
        {config.items.map((item) => (
          <div className="card item-card" key={item.id}>
            <div className="item-header">
              <h3>Item</h3>
              <button className="btn btn-danger" onClick={() => removeItem(item.id)}>
                <FiTrash2 />
                Delete
              </button>
            </div>

            <div className="fields-grid">
              <label>
                Label
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => updateItem(item.id, 'label', e.target.value)}
                />
              </label>
              <label>
                Priority
                <input
                  type="number"
                  value={item.priority}
                  onChange={(e) => updateItem(item.id, 'priority', Number(e.target.value))}
                />
              </label>
              <label className="full-width">
                Item Title
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => updateItem(item.id, 'title', e.target.value)}
                />
              </label>
              <label className="full-width">
                Item Content
                <textarea
                  rows={4}
                  value={item.content}
                  onChange={(e) => updateItem(item.id, 'content', e.target.value)}
                />
              </label>
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={item.isActive}
                  onChange={(e) => updateItem(item.id, 'isActive', e.target.checked)}
                />
                Visible on homepage
              </label>
            </div>
          </div>
        ))}
      </div>

      <style jsx>{`
        .admin-section {
          padding: 2rem;
          max-width: 1100px;
          margin: 0 auto;
        }

        .admin-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.2rem;
        }

        .header-actions {
          display: flex;
          gap: 0.75rem;
        }

        .card {
          background: white;
          border-radius: 12px;
          border: 1px solid #e5e7eb;
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.06);
          padding: 1rem;
          margin-bottom: 1rem;
        }

        .item-card {
          margin-bottom: 1rem;
        }

        .item-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.8rem;
        }

        .fields-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.8rem;
        }

        .full-width {
          grid-column: 1 / -1;
        }

        label {
          display: flex;
          flex-direction: column;
          gap: 0.45rem;
          font-size: 0.9rem;
          color: #334155;
          font-weight: 600;
        }

        input,
        textarea {
          width: 100%;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          padding: 0.65rem 0.75rem;
          font: inherit;
          color: #0f172a;
          background: #fff;
        }

        .checkbox {
          flex-direction: row;
          align-items: center;
          gap: 0.5rem;
        }

        .checkbox input {
          width: auto;
          margin: 0;
        }

        .btn {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          border: 1px solid transparent;
          border-radius: 8px;
          padding: 0.55rem 0.85rem;
          cursor: pointer;
          font-size: 0.88rem;
          font-weight: 600;
        }

        .btn-primary {
          background: #0f766e;
          color: white;
        }

        .btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .btn-secondary {
          background: #e2e8f0;
          color: #1e293b;
        }

        .btn-danger {
          background: #fee2e2;
          color: #991b1b;
        }

        .alert {
          margin-bottom: 0.9rem;
          border-radius: 8px;
          padding: 0.75rem 0.85rem;
          font-size: 0.9rem;
          font-weight: 600;
        }

        .alert.error {
          background: #fee2e2;
          color: #991b1b;
        }

        .alert.success {
          background: #dcfce7;
          color: #166534;
        }

        .loading-state {
          margin-top: 0.75rem;
          color: #475569;
        }

        @media (max-width: 768px) {
          .admin-section {
            padding: 1rem;
          }

          .admin-header {
            flex-direction: column;
            align-items: stretch;
          }

          .header-actions {
            width: 100%;
            justify-content: space-between;
          }

          .fields-grid {
            grid-template-columns: 1fr;
          }

          .full-width {
            grid-column: auto;
          }
        }
      `}</style>
    </div>
  );
};

export default HomepageShowcaseManagement;
