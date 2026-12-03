import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Target, Plus, X, ArrowLeft, Camera, Upload, Trash2 } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import { useAuth } from '../hooks/useAuth';
import { Button, Input, Select, Textarea, Spinner, Toast, SkillLevelBadge } from '../components/common';
import './EditProfile.css';

export const EditProfile = () => {
  const { user: authUser, updateUser } = useAuth();
  const navigate = useNavigate();

  // Basic profile states
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [availability, setAvailability] = useState([]);
  const [avatarUrl, setAvatarUrl] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [avatarError, setAvatarError] = useState('');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [removingAvatar, setRemovingAvatar] = useState(false);
  const avatarInputRef = useRef(null);

  // Skills states
  const [availableSkills, setAvailableSkills] = useState([]);
  const [skillsOffered, setSkillsOffered] = useState([]);
  const [skillsWanted, setSkillsWanted] = useState([]);

  // Form helpers
  const [offeredCategoryFilter, setOfferedCategoryFilter] = useState('');
  const [offeredSkillId, setOfferedSkillId] = useState('');
  const [offeredLevel, setOfferedLevel] = useState('intermediate');

  const [wantedCategoryFilter, setWantedCategoryFilter] = useState('');
  const [wantedSkillId, setWantedSkillId] = useState('');
  const [wantedLevel, setWantedLevel] = useState('beginner');

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await axiosInstance.get('/categories');
      return res.data?.data?.categories || [];
    },
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const availabilityOptions = [
    { id: 'weekday-mornings', label: 'Weekday Mornings' },
    { id: 'weekday-evenings', label: 'Weekday Evenings' },
    { id: 'weekends', label: 'Weekends' },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch public skills taxonomy
        const skillsRes = await axiosInstance.get('/skills');
        if (skillsRes.data?.success) {
          setAvailableSkills(skillsRes.data.data.skills);
        }

        // Fetch current user's full profile
        const userRes = await axiosInstance.get('/users/me');
        if (userRes.data?.success) {
          const u = userRes.data.data.user;
          setName(u.name || '');
          setBio(u.bio || '');
          setLocation(u.location || '');
          setAvatarUrl(u.avatar || '');
          setAvailability(u.availability || []);

          // Normalize skills offered
          const offered = (u.skillsOffered || []).map((item) => ({
            skill: item.skill?._id || item.skill,
            skillName: item.skill?.name || 'Skill',
            skillCategory: item.skill?.category || '',
            level: item.level,
          }));
          setSkillsOffered(offered);

          // Normalize skills wanted
          const wanted = (u.skillsWanted || []).map((item) => ({
            skill: item.skill?._id || item.skill,
            skillName: item.skill?.name || 'Skill',
            skillCategory: item.skill?.category || '',
            level: item.level,
          }));
          setSkillsWanted(wanted);
        }
      } catch (err) {
        setToast({
          message: err.response?.data?.message || 'Failed to load profile data',
          type: 'error',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleAvatarFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      const msg = 'Only JPEG, PNG, and WebP images are allowed.';
      setAvatarError(msg);
      setAvatarFile(null);
      setAvatarPreview('');
      setToast({ message: msg, type: 'error' });
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      const msg = 'Image size must not exceed 2 MB.';
      setAvatarError(msg);
      setAvatarFile(null);
      setAvatarPreview('');
      setToast({ message: msg, type: 'error' });
      return;
    }

    setAvatarError('');
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAvatarUpload = async () => {
    if (!avatarFile) return;

    setUploadingAvatar(true);
    setAvatarError('');
    try {
      const formData = new FormData();
      formData.append('avatar', avatarFile);

      const res = await axiosInstance.post('/users/me/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data?.success) {
        const updatedUser = res.data.data.user;
        setAvatarUrl(updatedUser.avatar || '');
        setAvatarFile(null);
        setAvatarPreview('');
        if (avatarInputRef.current) avatarInputRef.current.value = '';
        updateUser(updatedUser);
        setToast({ message: 'Profile photo updated!', type: 'success' });
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to upload profile photo';
      setAvatarError(msg);
      setToast({
        message: msg,
        type: 'error',
      });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setAvatarError('');

    // If user only picked a local file not uploaded yet, just clear selection
    if (avatarFile && !avatarUrl) {
      setAvatarFile(null);
      setAvatarPreview('');
      if (avatarInputRef.current) avatarInputRef.current.value = '';
      return;
    }

    setRemovingAvatar(true);
    try {
      const res = await axiosInstance.delete('/users/me/avatar');
      if (res.data?.success) {
        const updatedUser = res.data.data.user;
        setAvatarUrl('');
        setAvatarFile(null);
        setAvatarPreview('');
        if (avatarInputRef.current) avatarInputRef.current.value = '';
        updateUser(updatedUser);
        setToast({ message: 'Profile photo removed.', type: 'success' });
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to remove profile photo';
      setAvatarError(msg);
      setToast({ message: msg, type: 'error' });
    } finally {
      setRemovingAvatar(false);
    }
  };

  const handleAvailabilityToggle = (optionId) => {
    setAvailability((prev) =>
      prev.includes(optionId)
        ? prev.filter((id) => id !== optionId)
        : [...prev, optionId]
    );
  };

  const handleAddOfferedSkill = () => {
    if (!offeredSkillId) return;

    if (skillsOffered.some((item) => item.skill === offeredSkillId)) {
      setToast({ message: 'Skill already added to your offered list', type: 'warning' });
      return;
    }

    const selectedSkill = availableSkills.find((s) => s._id === offeredSkillId);
    setSkillsOffered((prev) => [
      ...prev,
      {
        skill: offeredSkillId,
        skillName: selectedSkill ? selectedSkill.name : 'Skill',
        skillCategory: selectedSkill ? selectedSkill.category : '',
        level: offeredLevel,
      },
    ]);
    setOfferedSkillId('');
  };

  const handleRemoveOfferedSkill = (skillId) => {
    setSkillsOffered((prev) => prev.filter((item) => item.skill !== skillId));
  };

  const handleAddWantedSkill = () => {
    if (!wantedSkillId) return;

    if (skillsWanted.some((item) => item.skill === wantedSkillId)) {
      setToast({ message: 'Skill already added to your wanted list', type: 'warning' });
      return;
    }

    const selectedSkill = availableSkills.find((s) => s._id === wantedSkillId);
    setSkillsWanted((prev) => [
      ...prev,
      {
        skill: wantedSkillId,
        skillName: selectedSkill ? selectedSkill.name : 'Skill',
        skillCategory: selectedSkill ? selectedSkill.category : '',
        level: wantedLevel,
      },
    ]);
    setWantedSkillId('');
  };

  const handleRemoveWantedSkill = (skillId) => {
    setSkillsWanted((prev) => prev.filter((item) => item.skill !== skillId));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const payload = {
        name,
        bio,
        location,
        availability,
        skillsOffered: skillsOffered.map((item) => ({
          skill: item.skill,
          level: item.level,
        })),
        skillsWanted: skillsWanted.map((item) => ({
          skill: item.skill,
          level: item.level,
        })),
      };

      const res = await axiosInstance.put('/users/me', payload);

      if (res.data?.success) {
        const updatedUser = res.data.data.user;
        updateUser(updatedUser);

        setToast({ message: 'Profile updated successfully!', type: 'success' });
        setTimeout(() => {
          navigate(`/profile/${updatedUser._id}`);
        }, 600);
      }
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Error updating profile',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Spinner size={36} />
      </div>
    );
  }

  return (
    <div className="edit-profile-page">
      <div className="edit-profile-page__card">
        <div className="edit-profile-page__header">
          <div>
            <h1 className="edit-profile-page__title">
              Edit Your Profile
            </h1>
            <p className="edit-profile-page__subtitle">
              Update your personal details and manage the skills you teach and learn.
            </p>
          </div>
          <Button
            variant="secondary"
            onClick={() => navigate(`/profile/${authUser?._id}`)}
            style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}
          >
            <ArrowLeft style={{ width: '1rem', height: '1rem' }} />
            Cancel & Return
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="edit-profile-page__form">
          {/* Avatar Upload */}
          <div className="edit-profile-page__avatar-section">
            <div className="edit-profile-page__avatar-preview">
              {avatarPreview || avatarUrl ? (
                <img
                  src={avatarPreview || avatarUrl}
                  alt={name || 'Profile avatar'}
                  className="edit-profile-page__avatar-img"
                />
              ) : (
                <span>{name ? name.charAt(0).toUpperCase() : 'U'}</span>
              )}
            </div>
            <div className="edit-profile-page__avatar-controls">
              <h3 className="edit-profile-page__section-title">Profile Photo</h3>
              <p className="edit-profile-page__avatar-hint">
                JPEG, PNG, or WebP up to 2 MB.
              </p>
              <div className="edit-profile-page__avatar-actions">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={uploadingAvatar || removingAvatar}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}
                >
                  <Camera style={{ width: '1rem', height: '1rem' }} />
                  Change photo
                </Button>
                <input
                  ref={avatarInputRef}
                  id="avatar-file-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarFileChange}
                  className="edit-profile-page__file-input"
                />
                {avatarFile && (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={handleAvatarUpload}
                    loading={uploadingAvatar}
                    disabled={removingAvatar}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}
                  >
                    <Upload style={{ width: '0.875rem', height: '0.875rem' }} />
                    Upload
                  </Button>
                )}
                {(avatarPreview || avatarUrl) && (
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={handleRemoveAvatar}
                    loading={removingAvatar}
                    disabled={uploadingAvatar}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}
                  >
                    <Trash2 style={{ width: '0.875rem', height: '0.875rem' }} />
                    Remove photo
                  </Button>
                )}
              </div>
              {avatarError && (
                <p className="edit-profile-page__avatar-error" role="alert">
                  {avatarError}
                </p>
              )}
            </div>
          </div>

          {/* Personal Info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 className="edit-profile-page__section-title">
              Personal Information
            </h3>

            <Input
              id="name"
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <Input
              id="location"
              label="Location / City"
              placeholder="e.g. Cairo, Egypt or Remote"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />

            <div>
              <Textarea
                id="bio"
                label="Biography"
                rows={4}
                maxLength={500}
                placeholder="Tell others what you are passionate about, your teaching style, or learning goals..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--color-gray-400)', display: 'block', textAlign: 'right', marginTop: '0.25rem' }}>
                {bio.length}/500
              </span>
            </div>
          </div>

          {/* Availability */}
          <div style={{ paddingTop: '1rem', borderTop: '1px solid var(--color-gray-100)' }}>
            <h3 className="edit-profile-page__section-title" style={{ marginBottom: '0.75rem' }}>
              When are you available for exchanges?
            </h3>
            <div className="edit-profile-page__avail-group">
              {availabilityOptions.map((opt) => (
                <label
                  key={opt.id}
                  className={`edit-profile-page__avail-label ${
                    availability.includes(opt.id)
                      ? 'edit-profile-page__avail-label--checked'
                      : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={availability.includes(opt.id)}
                    onChange={() => handleAvailabilityToggle(opt.id)}
                    style={{ width: '1rem', height: '1rem' }}
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>

          {/* Skills Offered Section */}
          <div className="edit-profile-page__skill-box">
            <h3 className="edit-profile-page__skill-box-title edit-profile-page__skill-box-title--teach">
              <BookOpen style={{ width: '1.25rem', height: '1.25rem', color: 'var(--color-success)' }} />
              Skills You Teach (Offered)
            </h3>

            {/* Add skill row */}
            <div style={{ marginBottom: '0.75rem' }}>
              <Select
                id="offered-category-filter"
                label="Filter by Category"
                value={offeredCategoryFilter}
                onChange={(e) => {
                  setOfferedCategoryFilter(e.target.value);
                  setOfferedSkillId('');
                }}
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="edit-profile-page__add-row">
              <div>
                <Select
                  id="offered-skill"
                  label="Select Skill"
                  value={offeredSkillId}
                  onChange={(e) => setOfferedSkillId(e.target.value)}
                >
                  <option value="">Select a skill to teach...</option>
                  {availableSkills
                    .filter((s) => !offeredCategoryFilter || s.category === offeredCategoryFilter)
                    .map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.name} ({s.category})
                      </option>
                    ))}
                </Select>
              </div>

              <div>
                <Select
                  id="offered-level"
                  label="Proficiency Level"
                  value={offeredLevel}
                  onChange={(e) => setOfferedLevel(e.target.value)}
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </Select>
              </div>

              <div>
                <Button
                  variant="secondary"
                  type="button"
                  onClick={handleAddOfferedSkill}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem', minHeight: '42px' }}
                >
                  <Plus style={{ width: '1rem', height: '1rem' }} />
                  Add
                </Button>
              </div>
            </div>

            {/* List */}
            {skillsOffered.length > 0 ? (
              <div className="edit-profile-page__skill-list">
                {skillsOffered.map((item) => (
                  <div
                    key={item.skill}
                    className="edit-profile-page__skill-item"
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                      <span style={{ fontWeight: 600, color: 'var(--color-gray-800)', fontSize: '0.875rem' }}>{item.skillName}</span>
                      <SkillLevelBadge level={item.level} />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveOfferedSkill(item.skill)}
                      className="edit-profile-page__remove-btn"
                      aria-label={`Remove ${item.skillName}`}
                    >
                      <X style={{ width: '1rem', height: '1rem' }} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--color-gray-400)', fontSize: '0.75rem', margin: 0 }}>
                No skills added yet. Select one above and click 'Add'.
              </p>
            )}
          </div>

          {/* Skills Wanted Section */}
          <div className="edit-profile-page__skill-box">
            <h3 className="edit-profile-page__skill-box-title edit-profile-page__skill-box-title--learn">
              <Target style={{ width: '1.25rem', height: '1.25rem', color: 'var(--color-primary)' }} />
              Skills You Want to Learn
            </h3>

            {/* Add skill row */}
            <div style={{ marginBottom: '0.75rem' }}>
              <Select
                id="wanted-category-filter"
                label="Filter by Category"
                value={wantedCategoryFilter}
                onChange={(e) => {
                  setWantedCategoryFilter(e.target.value);
                  setWantedSkillId('');
                }}
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="edit-profile-page__add-row">
              <div>
                <Select
                  id="wanted-skill"
                  label="Select Skill"
                  value={wantedSkillId}
                  onChange={(e) => setWantedSkillId(e.target.value)}
                >
                  <option value="">Select a skill to learn...</option>
                  {availableSkills
                    .filter((s) => !wantedCategoryFilter || s.category === wantedCategoryFilter)
                    .map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.name} ({s.category})
                      </option>
                    ))}
                </Select>
              </div>

              <div>
                <Select
                  id="wanted-level"
                  label="Target Level"
                  value={wantedLevel}
                  onChange={(e) => setWantedLevel(e.target.value)}
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </Select>
              </div>

              <div>
                <Button
                  variant="secondary"
                  type="button"
                  onClick={handleAddWantedSkill}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem', minHeight: '42px' }}
                >
                  <Plus style={{ width: '1rem', height: '1rem' }} />
                  Add
                </Button>
              </div>
            </div>

            {/* List */}
            {skillsWanted.length > 0 ? (
              <div className="edit-profile-page__skill-list">
                {skillsWanted.map((item) => (
                  <div
                    key={item.skill}
                    className="edit-profile-page__skill-item"
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                      <span style={{ fontWeight: 600, color: 'var(--color-gray-800)', fontSize: '0.875rem' }}>{item.skillName}</span>
                      <SkillLevelBadge level={item.level} />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveWantedSkill(item.skill)}
                      className="edit-profile-page__remove-btn"
                      aria-label={`Remove ${item.skillName}`}
                    >
                      <X style={{ width: '1rem', height: '1rem' }} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--color-gray-400)', fontSize: '0.75rem', margin: 0 }}>
                No desired skills added yet. Select one above and click 'Add'.
              </p>
            )}
          </div>

          <div className="edit-profile-page__actions">
            <Button
              variant="secondary"
              type="button"
              onClick={() => navigate(`/profile/${authUser?._id}`)}
            >
              Cancel
            </Button>
            <Button variant="primary" type="submit" loading={submitting}>
              Save Profile Changes
            </Button>
          </div>
        </form>
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};
