import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Plus, Edit2, Trash2, GraduationCap, X } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import { useAuth } from '../../hooks/useAuth';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  Button,
  Input,
  Select,
  Textarea,
  Modal,
  Toast,
  ConfirmDialog,
  TableRowSkeleton,
} from '../../components/common';
import './AdminSkills.css';

const PAGE_SIZE = 10;

export const AdminSkills = () => {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState(null);

  // Skill Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState(null);
  const [formData, setFormData] = useState({ name: '', category: '', description: '' });
  const [modalError, setModalError] = useState('');

  // Quick "+ New category" inline creator inside Add/Edit Skill modal
  const [showQuickCat, setShowQuickCat] = useState(false);
  const [quickCatName, setQuickCatName] = useState('');
  const [quickCatError, setQuickCatError] = useState('');

  // Delete ConfirmDialog state
  const [deleteDialog, setDeleteDialog] = useState({
    isOpen: false,
    skill: null,
  });

  // Fetch admin skills
  const {
    data: skills = [],
    isLoading: skillsLoading,
    isError: skillsError,
    error: skillsFetchError,
  } = useQuery({
    queryKey: ['admin-skills'],
    queryFn: async () => {
      const res = await axiosInstance.get('/admin/skills');
      return res.data?.data || [];
    },
  });

  // Fetch public categories from API
  const {
    data: categories = [],
    isLoading: categoriesLoading,
  } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await axiosInstance.get('/categories');
      return res.data?.data?.categories || [];
    },
  });

  useEffect(() => {
    if (skillsError) {
      setToast({
        message: skillsFetchError?.response?.data?.message || 'Failed to fetch skills catalog',
        type: 'error',
      });
    }
  }, [skillsError, skillsFetchError]);

  // Reset page when filter or search changes
  useEffect(() => {
    setPage(1);
  }, [search, categoryFilter]);

  const invalidateSkillsAndCategories = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-skills'] });
    queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    queryClient.invalidateQueries({ queryKey: ['categories'] });
  };

  const saveSkillMutation = useMutation({
    mutationFn: async ({ isEdit, id, payload }) => {
      if (isEdit) {
        const res = await axiosInstance.put(`/admin/skills/${id}`, payload);
        return res.data;
      }
      const res = await axiosInstance.post('/admin/skills', payload);
      return res.data;
    },
    onSuccess: (_data, variables) => {
      setToast({
        message: variables.isEdit ? 'Skill updated successfully' : 'Skill created successfully',
        type: 'success',
      });
      setModalOpen(false);
      invalidateSkillsAndCategories();
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Failed to save skill';
      setModalError(msg);
      setToast({ message: msg, type: 'error' });
    },
  });

  const deleteSkillMutation = useMutation({
    mutationFn: async (skillId) => {
      const res = await axiosInstance.delete(`/admin/skills/${skillId}`);
      return res.data;
    },
    onSuccess: (data) => {
      setDeleteDialog({ isOpen: false, skill: null });
      setToast({ message: data?.message || 'Skill deleted', type: 'success' });
      invalidateSkillsAndCategories();
    },
    onError: (err) => {
      setDeleteDialog({ isOpen: false, skill: null });
      setToast({
        message: err.response?.data?.message || 'Failed to delete skill',
        type: 'error',
      });
    },
  });

  const quickCreateCatMutation = useMutation({
    mutationFn: async (name) => {
      const res = await axiosInstance.post('/admin/categories', { name });
      return res.data;
    },
    onSuccess: (data) => {
      const createdName = data?.data?.name || quickCatName.trim();
      setQuickCatName('');
      setQuickCatError('');
      setShowQuickCat(false);
      setFormData((prev) => ({ ...prev, category: createdName }));
      invalidateSkillsAndCategories();
      setToast({
        message: `Category '${createdName}' created and selected`,
        type: 'success',
      });
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Failed to create category';
      setQuickCatError(msg);
      setToast({ message: msg, type: 'error' });
    },
  });

  const openCreateModal = () => {
    setEditingSkill(null);
    setFormData({
      name: '',
      category: categories[0]?.name || '',
      description: '',
    });
    setModalError('');
    setShowQuickCat(false);
    setQuickCatName('');
    setQuickCatError('');
    setModalOpen(true);
  };

  const openEditModal = (skill) => {
    setEditingSkill(skill);
    setFormData({
      name: skill.name || '',
      category: skill.category || categories[0]?.name || '',
      description: skill.description || '',
    });
    setModalError('');
    setShowQuickCat(false);
    setQuickCatName('');
    setQuickCatError('');
    setModalOpen(true);
  };

  const handleModalSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setModalError('Skill name is required');
      return;
    }
    if (!formData.category.trim()) {
      setModalError('Category is required');
      return;
    }

    setModalError('');
    saveSkillMutation.mutate({
      isEdit: Boolean(editingSkill),
      id: editingSkill?._id,
      payload: formData,
    });
  };

  const handleQuickCategoryCreate = () => {
    const trimmed = quickCatName.trim();
    if (trimmed.length < 2 || trimmed.length > 40) {
      setQuickCatError('Category name must be between 2 and 40 characters');
      return;
    }
    setQuickCatError('');
    quickCreateCatMutation.mutate(trimmed);
  };

  const promptDeleteSkill = (skill) => {
    setDeleteDialog({
      isOpen: true,
      skill,
    });
  };

  const executeDeleteSkill = () => {
    const skill = deleteDialog.skill;
    if (!skill) return;
    deleteSkillMutation.mutate(skill._id);
  };

  // Filter skills client-side
  const filteredSkills = (skills || []).filter((s) => {
    const skillName = s?.name || '';
    const skillDesc = s?.description || '';
    const matchesSearch =
      skillName.toLowerCase().includes((search || '').toLowerCase()) ||
      skillDesc.toLowerCase().includes((search || '').toLowerCase());
    const matchesCategory = !categoryFilter || s?.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const totalPages = Math.max(1, Math.ceil(filteredSkills.length / PAGE_SIZE));
  const paginatedSkills = filteredSkills.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <AdminLayout
      title="Skill Management"
      subtitle="Curate the official skill catalog, manage categories, and review user adoption"
    >
      <div className="admin-skills">
        {/* Top Action Bar */}
        <div className="admin-skills__action-bar">
          <div className="admin-skills__filters">
            <div className="admin-skills__search-input">
              <Input
                id="skill-search"
                placeholder="Filter skills by keyword..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search style={{ width: '1rem', height: '1rem' }} />}
              />
            </div>

            <div className="admin-skills__cat-select">
              <Select
                id="category-filter"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                disabled={categoriesLoading}
              >
                <option value="">All Categories ({skills.length})</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </Select>
            </div>

            {(search || categoryFilter) && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSearch('');
                  setCategoryFilter('');
                }}
                style={{ height: '2.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
              >
                <X style={{ width: '1rem', height: '1rem' }} />
                Reset
              </Button>
            )}
          </div>

          <div className="admin-skills__action-buttons">
            <Button
              variant="primary"
              onClick={openCreateModal}
              style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', height: '2.5rem', flexShrink: 0 }}
            >
              <Plus style={{ width: '1rem', height: '1rem' }} />
              Add New Skill
            </Button>
          </div>
        </div>

        {/* Skills Table */}
        <div className="admin-skills__table-card">
          {skillsLoading ? (
            <div style={{ padding: '1.5rem' }}>
              <table className="admin-skills__table">
                <tbody>
                  <TableRowSkeleton cols={5} />
                  <TableRowSkeleton cols={5} />
                  <TableRowSkeleton cols={5} />
                  <TableRowSkeleton cols={5} />
                  <TableRowSkeleton cols={5} />
                </tbody>
              </table>
            </div>
          ) : filteredSkills.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-gray-500)' }}>
              <Search style={{ width: '3rem', height: '3rem', color: 'var(--color-gray-300)', margin: '0 auto 0.75rem auto' }} />
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-gray-900)', margin: '0 0 0.25rem 0' }}>
                No matching skills found
              </h3>
              <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--color-gray-500)' }}>
                Try searching with another keyword or create a new skill above.
              </p>
            </div>
          ) : (
            <div className="admin-skills__table-scroll">
              <table className="admin-skills__table">
                <thead className="admin-skills__thead">
                  <tr>
                    <th className="admin-skills__th admin-skills__th-edge">Skill Name</th>
                    <th className="admin-skills__th">Category</th>
                    <th className="admin-skills__th">Description</th>
                    <th className="admin-skills__th">Community Usage</th>
                    <th className="admin-skills__th admin-skills__th-edge" style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedSkills.map((s) => (
                    <tr key={s._id} className="admin-skills__tr">
                      <td className="admin-skills__td admin-skills__td-edge">
                        <div className="admin-skills__name-cell">
                          <GraduationCap style={{ width: '1rem', height: '1rem', color: 'var(--color-primary)', flexShrink: 0 }} />
                          <span>{s.name}</span>
                        </div>
                      </td>

                      <td className="admin-skills__td">
                        <span className="admin-skills__cat-pill">
                          {s.category}
                        </span>
                      </td>

                      <td className="admin-skills__td admin-skills__desc-cell">
                        {s.description || <span style={{ color: 'var(--color-gray-400)', fontStyle: 'italic' }}>No description</span>}
                      </td>

                      <td className="admin-skills__td">
                        <span
                          className={`admin-skills__usage-badge ${
                            s.usageCount > 0
                              ? 'admin-skills__usage-badge--active'
                              : 'admin-skills__usage-badge--none'
                          }`}
                        >
                          {s.usageCount} {s.usageCount === 1 ? 'user' : 'users'}
                        </span>
                      </td>

                      <td className="admin-skills__td admin-skills__td-edge admin-skills__actions-cell">
                        <div className="admin-skills__actions-wrap">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => openEditModal(s)}
                            style={{ fontSize: '0.75rem', padding: '0.375rem 0.625rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                          >
                            <Edit2 style={{ width: '0.875rem', height: '0.875rem' }} />
                            Edit
                          </Button>
                          {isAdmin && (
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => promptDeleteSkill(s)}
                              style={{ fontSize: '0.75rem', padding: '0.375rem 0.625rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                              title={s.usageCount > 0 ? 'Cannot delete skill in active user profiles' : 'Delete skill'}
                            >
                              <Trash2 style={{ width: '0.875rem', height: '0.875rem' }} />
                              Delete
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Client-side Pagination */}
          {totalPages > 1 && (
            <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--color-gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(249, 250, 251, 0.8)', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)' }}>
                Showing {(page - 1) * PAGE_SIZE + 1} to {Math.min(page * PAGE_SIZE, filteredSkills.length)} of {filteredSkills.length} skills
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-gray-700)', padding: '0 0.5rem' }}>
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Add / Edit Skill Modal */}
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title={editingSkill ? `Edit Skill: ${editingSkill.name}` : 'Add New Skill'}
        >
          <form onSubmit={handleModalSubmit} className="admin-skills__modal-form">
            <div>
              <Input
                id="skill-name-input"
                label="Skill Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Node.js, French, Acoustic Guitar..."
                required
              />
            </div>

            <div>
              <div className="admin-skills__category-header">
                <label htmlFor="skill-category-select" className="admin-skills__category-label">
                  Category <span className="admin-skills__category-required">*</span>
                </label>
                {isAdmin && (
                  <button
                    type="button"
                    className="admin-skills__new-cat-link"
                    onClick={() => {
                      setShowQuickCat((prev) => !prev);
                      setQuickCatError('');
                    }}
                  >
                    {showQuickCat ? 'Cancel new category' : '+ New category'}
                  </button>
                )}
              </div>

              <Select
                id="skill-category-select"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                disabled={categoriesLoading}
                required
              >
                {categories.length === 0 ? (
                  <option value="">No categories available</option>
                ) : (
                  <>
                    {!formData.category && <option value="">Select a category...</option>}
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </>
                )}
              </Select>

              {showQuickCat && (
                <div className="admin-skills__quick-cat">
                  <div className="admin-skills__quick-cat-row">
                    <div className="admin-skills__quick-cat-input">
                      <Input
                        id="quick-cat-input"
                        placeholder="New category name (2-40 chars)..."
                        value={quickCatName}
                        onChange={(e) => setQuickCatName(e.target.value)}
                        maxLength={40}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      loading={quickCreateCatMutation.isPending}
                      onClick={handleQuickCategoryCreate}
                      style={{ height: '2.5rem', flexShrink: 0 }}
                    >
                      Create
                    </Button>
                  </div>
                  {quickCatError && (
                    <p className="admin-skills__quick-cat-error">{quickCatError}</p>
                  )}
                </div>
              )}
            </div>

            <div>
              <Textarea
                id="skill-desc-input"
                label="Description (Optional)"
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Brief description of this skill or domain..."
                maxLength={500}
              />
            </div>

            {modalError && (
              <div className="admin-skills__modal-error">
                {modalError}
              </div>
            )}

            <div className="admin-skills__modal-actions">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setModalOpen(false)}
                disabled={saveSkillMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={saveSkillMutation.isPending}
              >
                {editingSkill ? 'Update Skill' : 'Create Skill'}
              </Button>
            </div>
          </form>
        </Modal>

        {/* Delete Confirmation Dialog */}
        <ConfirmDialog
          isOpen={deleteDialog.isOpen}
          onClose={() => setDeleteDialog({ isOpen: false, skill: null })}
          onConfirm={executeDeleteSkill}
          title="Delete Skill Catalog Item"
          message={`Are you sure you want to permanently delete '${deleteDialog.skill?.name}' from the skills catalog? This action cannot be undone.`}
          confirmText="Delete Skill"
          variant="danger"
          loading={deleteSkillMutation.isPending}
        />

        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
      </div>
    </AdminLayout>
  );
};
