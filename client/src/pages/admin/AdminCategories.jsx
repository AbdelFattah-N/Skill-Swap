import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit2, Trash2, Check, X, Tags } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  Button,
  Input,
  ConfirmDialog,
  Skeleton,
  EmptyState,
  Toast,
} from '../../components/common';
import './AdminCategories.css';

export const AdminCategories = () => {
  const queryClient = useQueryClient();

  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [formError, setFormError] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [editError, setEditError] = useState('');

  const [toast, setToast] = useState(null);

  const [deleteDialog, setDeleteDialog] = useState({
    isOpen: false,
    category: null,
  });

  const {
    data: categories = [],
    isLoading,
    isError,
    error: fetchError,
  } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => {
      const res = await axiosInstance.get('/admin/categories');
      return res.data?.data || [];
    },
  });

  const invalidateCategoryQueries = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    queryClient.invalidateQueries({ queryKey: ['categories'] });
    queryClient.invalidateQueries({ queryKey: ['admin-skills'] });
  };

  const createMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await axiosInstance.post('/admin/categories', payload);
      return res.data;
    },
    onSuccess: (data) => {
      setNewName('');
      setNewDescription('');
      setFormError('');
      invalidateCategoryQueries();
      setToast({
        message: data?.message || 'Category created successfully',
        type: 'success',
      });
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Failed to create category';
      setFormError(msg);
      setToast({ message: msg, type: 'error' });
    },
  });

  const renameMutation = useMutation({
    mutationFn: async ({ id, name }) => {
      const res = await axiosInstance.put(`/admin/categories/${id}`, { name });
      return res.data;
    },
    onSuccess: (data) => {
      setEditingId(null);
      setEditingName('');
      setEditError('');
      invalidateCategoryQueries();
      setToast({
        message: data?.message || 'Category renamed successfully',
        type: 'success',
      });
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Failed to rename category';
      setEditError(msg);
      setToast({ message: msg, type: 'error' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const res = await axiosInstance.delete(`/admin/categories/${id}`);
      return res.data;
    },
    onSuccess: (data) => {
      setDeleteDialog({ isOpen: false, category: null });
      invalidateCategoryQueries();
      setToast({
        message: data?.message || 'Category deleted successfully',
        type: 'success',
      });
    },
    onError: (err) => {
      setDeleteDialog({ isOpen: false, category: null });
      const msg = err.response?.data?.message || 'Failed to delete category';
      setToast({ message: msg, type: 'error' });
    },
  });

  const handleAddSubmit = (e) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (trimmed.length < 2 || trimmed.length > 40) {
      setFormError('Category name must be between 2 and 40 characters');
      return;
    }
    setFormError('');
    createMutation.mutate({
      name: trimmed,
      description: newDescription.trim(),
    });
  };

  const startEditing = (cat) => {
    setEditingId(cat._id);
    setEditingName(cat.name);
    setEditError('');
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingName('');
    setEditError('');
  };

  const handleRenameSubmit = (e, id) => {
    e.preventDefault();
    const trimmed = editingName.trim();
    if (trimmed.length < 2 || trimmed.length > 40) {
      setEditError('Category name must be between 2 and 40 characters');
      return;
    }
    setEditError('');
    renameMutation.mutate({ id, name: trimmed });
  };

  return (
    <AdminLayout
      title="Category Management"
      subtitle="Create, rename, and organize skill categories across the platform"
    >
      <div className="admin-categories">
        {/* Add Category Card */}
        <form onSubmit={handleAddSubmit} className="admin-categories__add-card">
          <div className="admin-categories__add-fields">
            <div className="admin-categories__name-input">
              <Input
                id="new-category-name"
                label="New Category Name"
                placeholder="e.g. Data Science"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                maxLength={40}
                required
              />
            </div>
            <div className="admin-categories__desc-input">
              <Input
                id="new-category-desc"
                label="Description (Optional)"
                placeholder="Short description..."
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                maxLength={500}
              />
            </div>
            <div className="admin-categories__add-btn-wrap">
              <Button
                type="submit"
                variant="primary"
                loading={createMutation.isPending}
                style={{ height: '2.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
              >
                <Plus style={{ width: '1rem', height: '1rem' }} />
                Add Category
              </Button>
            </div>
          </div>
          {formError && <p className="admin-categories__error">{formError}</p>}
        </form>

        {/* Categories List Card */}
        <div className="admin-categories__list-card">
          {isLoading ? (
            <div className="admin-categories__skeletons">
              <Skeleton height="3rem" rounded="rounded-lg" />
              <Skeleton height="3rem" rounded="rounded-lg" />
              <Skeleton height="3rem" rounded="rounded-lg" />
              <Skeleton height="3rem" rounded="rounded-lg" />
            </div>
          ) : isError ? (
            <div className="admin-categories__error-box">
              {fetchError?.response?.data?.message || 'Failed to load categories'}
            </div>
          ) : categories.length === 0 ? (
            <EmptyState
              icon={Tags}
              title="No categories yet"
              description="Add your first skill category above to start organizing skills."
            />
          ) : (
            <ul className="admin-categories__list">
              {categories.map((cat) => {
                const isEditing = editingId === cat._id;
                return (
                  <li key={cat._id} className="admin-categories__item">
                    {isEditing ? (
                      <form
                        onSubmit={(e) => handleRenameSubmit(e, cat._id)}
                        className="admin-categories__edit-form"
                      >
                        <div className="admin-categories__edit-input-wrap">
                          <Input
                            id={`rename-cat-${cat._id}`}
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            maxLength={40}
                            autoFocus
                            error={editError}
                          />
                        </div>
                        <div className="admin-categories__edit-actions">
                          <Button
                            type="submit"
                            variant="primary"
                            size="sm"
                            loading={renameMutation.isPending}
                            title="Save name"
                          >
                            <Check style={{ width: '0.875rem', height: '0.875rem' }} />
                            Save
                          </Button>
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={cancelEditing}
                            disabled={renameMutation.isPending}
                          >
                            <X style={{ width: '0.875rem', height: '0.875rem' }} />
                            Cancel
                          </Button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div className="admin-categories__item-info">
                          <div className="admin-categories__item-title-row">
                            <span className="admin-categories__item-name">{cat.name}</span>
                            <span
                              className={`admin-categories__count-badge ${
                                cat.skillCount > 0
                                  ? 'admin-categories__count-badge--active'
                                  : ''
                              }`}
                            >
                              {cat.skillCount} {cat.skillCount === 1 ? 'skill' : 'skills'}
                            </span>
                          </div>
                          {cat.description && (
                            <p className="admin-categories__item-desc">{cat.description}</p>
                          )}
                        </div>

                        <div className="admin-categories__item-actions">
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => startEditing(cat)}
                          >
                            <Edit2 style={{ width: '0.875rem', height: '0.875rem' }} />
                            Rename
                          </Button>
                          <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            onClick={() => setDeleteDialog({ isOpen: true, category: cat })}
                            title={
                              cat.skillCount > 0
                                ? 'Cannot delete category with assigned skills'
                                : 'Delete category'
                            }
                          >
                            <Trash2 style={{ width: '0.875rem', height: '0.875rem' }} />
                            Delete
                          </Button>
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <ConfirmDialog
          isOpen={deleteDialog.isOpen}
          onClose={() => setDeleteDialog({ isOpen: false, category: null })}
          onConfirm={() => {
            if (deleteDialog.category) {
              deleteMutation.mutate(deleteDialog.category._id);
            }
          }}
          title="Delete Category"
          message={`Are you sure you want to delete the category '${deleteDialog.category?.name}'? This action cannot be undone.`}
          confirmText="Delete Category"
          variant="danger"
          loading={deleteMutation.isPending}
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
