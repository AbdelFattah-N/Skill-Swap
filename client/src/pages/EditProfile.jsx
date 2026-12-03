import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Target, Plus, X, ArrowLeft } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import { useAuth } from '../hooks/useAuth';
import { Button, Input, Select, Textarea, Spinner, Toast, SkillLevelBadge } from '../components/common';
import './EditProfile.css';

export const EditProfile = () => {
  const { user: authUser, login } = useAuth();
  const navigate = useNavigate();

  // Basic profile states
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [availability, setAvailability] = useState([]);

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
        const currentToken = localStorage.getItem('skillswap_token');
        login(currentToken, updatedUser);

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
