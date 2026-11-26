import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Spinner, Button, Input, Modal, Toast } from '../../components/common';

const CATEGORY_PRESETS = [
  'Programming',
  'Language',
  'Music',
  'Design',
  'Business & Career',
  'Personal Development',
  'Fitness & Wellness',
  'Other',
];

export const AdminSkills = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [toast, setToast] = useState(null);

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState(null); // null = create mode; object = edit mode
  const [formData, setFormData] = useState({ name: '', category: 'Programming', description: '' });
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  const fetchSkills = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/admin/skills');
      if (res.data?.success) {
        setSkills(res.data.data);
      }
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Failed to fetch skills catalog',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  const openCreateModal = () => {
    setEditingSkill(null);
    setFormData({ name: '', category: 'Programming', description: '' });
    setModalError('');
    setModalOpen(true);
  };

  const openEditModal = (skill) => {
    setEditingSkill(skill);
    setFormData({
      name: skill.name || '',
      category: skill.category || 'Programming',
      description: skill.description || '',
    });
    setModalError('');
    setModalOpen(true);
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setModalError('Skill name is required');
      return;
    }
    if (!formData.category.trim()) {
      setModalError('Category is required');
      return;
    }

    setSubmitting(true);
    setModalError('');

    try {
      if (editingSkill) {
        // Update
        const res = await axiosInstance.put(`/admin/skills/${editingSkill._id}`, formData);
        if (res.data?.success) {
          setToast({ message: 'Skill updated successfully', type: 'success' });
          setModalOpen(false);
          fetchSkills();
        }
      } else {
        // Create
        const res = await axiosInstance.post('/admin/skills', formData);
        if (res.data?.success) {
          setToast({ message: 'Skill created successfully', type: 'success' });
          setModalOpen(false);
          fetchSkills();
        }
      }
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to save skill');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (skill) => {
    if (!window.confirm(`Are you sure you want to delete the skill '${skill.name}'?`)) {
      return;
    }

    try {
      const res = await axiosInstance.delete(`/admin/skills/${skill._id}`);
      if (res.data?.success) {
        setToast({ message: res.data.message || 'Skill deleted', type: 'success' });
        fetchSkills();
      }
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Failed to delete skill',
        type: 'error',
      });
    }
  };

  // Filter skills client-side
  const filteredSkills = skills.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      (s.description && s.description.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = !categoryFilter || s.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const categories = Array.from(new Set(skills.map((s) => s.category).filter(Boolean)));

  return (
    <AdminLayout
      title="Skill Management"
      subtitle="Curate the official skill catalog, add new domains, and review user adoption"
    >
      {/* Top Action Bar */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          padding: '20px 24px',
          border: '1px solid #e2e8f0',
          marginBottom: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', flex: '1' }}>
          <Input
            placeholder="Filter skills by keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ marginBottom: 0, minWidth: '220px', maxWidth: '340px' }}
          />

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: '6px',
              border: '1px solid #d1d5db',
              fontSize: '0.9rem',
              backgroundColor: '#ffffff',
              color: '#1e293b',
              cursor: 'pointer',
            }}
          >
            <option value="">All Categories ({skills.length})</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <Button variant="primary" onClick={openCreateModal} style={{ padding: '8px 18px' }}>
          + Add New Skill
        </Button>
      </div>

      {/* Skills Table */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          overflow: 'hidden',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
        }}
      >
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
            <Spinner size={36} />
          </div>
        ) : filteredSkills.length === 0 ? (
          <div style={{ padding: '48px 24px', textAlign: 'center', color: '#64748b' }}>
            <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🔍</div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#334155', margin: '0 0 4px 0' }}>
              No matching skills found
            </h3>
            <p style={{ margin: 0, fontSize: '0.85rem' }}>
              Try searching with another keyword or create a new skill above.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                  <th style={{ padding: '14px 20px', fontWeight: 600 }}>Skill Name</th>
                  <th style={{ padding: '14px 20px', fontWeight: 600 }}>Category</th>
                  <th style={{ padding: '14px 20px', fontWeight: 600 }}>Description</th>
                  <th style={{ padding: '14px 20px', fontWeight: 600 }}>Usage</th>
                  <th style={{ padding: '14px 20px', fontWeight: 600, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSkills.map((s) => (
                  <tr key={s._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px 20px', fontWeight: 600, color: '#0f172a' }}>
                      🎓 {s.name}
                    </td>

                    <td style={{ padding: '14px 20px' }}>
                      <span
                        style={{
                          backgroundColor: '#eff6ff',
                          color: '#1d4ed8',
                          padding: '3px 10px',
                          borderRadius: '12px',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          border: '1px solid #dbeafe',
                        }}
                      >
                        {s.category}
                      </span>
                    </td>

                    <td style={{ padding: '14px 20px', color: '#64748b', fontSize: '0.85rem', maxWidth: '340px' }}>
                      {s.description || <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>No description</span>}
                    </td>

                    <td style={{ padding: '14px 20px' }}>
                      <span
                        style={{
                          padding: '2px 8px',
                          borderRadius: '6px',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          backgroundColor: s.usageCount > 0 ? '#f0fdf4' : '#f8fafc',
                          color: s.usageCount > 0 ? '#15803d' : '#94a3b8',
                          border: '1px solid #e2e8f0',
                        }}
                      >
                        {s.usageCount} {s.usageCount === 1 ? 'user' : 'users'}
                      </span>
                    </td>

                    <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <Button
                          variant="secondary"
                          onClick={() => openEditModal(s)}
                          style={{ fontSize: '0.8rem', padding: '5px 10px' }}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          onClick={() => handleDelete(s)}
                          style={{ fontSize: '0.8rem', padding: '5px 10px' }}
                          title={s.usageCount > 0 ? 'Cannot delete skill in active user profiles' : 'Delete skill'}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Skill Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSkill ? `Edit Skill: ${editingSkill.name}` : 'Add New Skill'}
      >
        <form onSubmit={handleModalSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
              Skill Name <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Node.js, French, Acoustic Guitar..."
              style={{ marginBottom: 0 }}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
              Category <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '6px',
                  border: '1px solid #d1d5db',
                  fontSize: '0.9rem',
                  backgroundColor: '#ffffff',
                }}
              >
                {CATEGORY_PRESETS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
              Description (Optional)
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Brief description of this skill or domain..."
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '6px',
                border: '1px solid #d1d5db',
                fontSize: '0.9rem',
                fontFamily: 'inherit',
                resize: 'vertical',
                boxSizing: 'border-box',
              }}
              maxLength={500}
            />
          </div>

          {modalError && (
            <div
              style={{
                backgroundColor: '#fef2f2',
                color: '#b91c1c',
                padding: '10px 12px',
                borderRadius: '6px',
                fontSize: '0.85rem',
              }}
            >
              {modalError}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Saving...' : editingSkill ? 'Update Skill' : 'Create Skill'}
            </Button>
          </div>
        </form>
      </Modal>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </AdminLayout>
  );
};
