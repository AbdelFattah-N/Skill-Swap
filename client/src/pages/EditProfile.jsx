import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import { useAuth } from '../hooks/useAuth';
import { Button, Input, Spinner, Toast, SkillLevelBadge } from '../components/common';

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
  const [offeredSkillId, setOfferedSkillId] = useState('');
  const [offeredLevel, setOfferedLevel] = useState('intermediate');

  const [wantedSkillId, setWantedSkillId] = useState('');
  const [wantedLevel, setWantedLevel] = useState('beginner');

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
    <div style={{ maxWidth: '860px', margin: '30px auto', padding: '0 20px' }}>
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          padding: '32px',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
        }}
      >
        <div style={{ marginBottom: '28px' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, margin: '0 0 6px 0', color: '#111827' }}>
            Edit Your Profile
          </h1>
          <p style={{ margin: 0, color: '#6b7280', fontSize: '0.95rem' }}>
            Update your personal details and manage the skills you teach and learn.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Personal Info */}
          <div style={{ marginBottom: '28px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#374151', marginBottom: '16px' }}>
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

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
              <label style={{ fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>
                Biography
              </label>
              <textarea
                rows={4}
                maxLength={500}
                placeholder="Tell others what you are passionate about, your teaching style, or learning goals..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                style={{
                  padding: '10px 14px',
                  borderRadius: '6px',
                  border: '1px solid #d1d5db',
                  fontSize: '0.95rem',
                  outline: 'none',
                  fontFamily: 'inherit',
                }}
              />
              <span style={{ fontSize: '0.75rem', color: '#9ca3af', alignSelf: 'flex-end' }}>
                {bio.length}/500
              </span>
            </div>
          </div>

          {/* Availability */}
          <div style={{ marginBottom: '32px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#374151', marginBottom: '12px' }}>
              When are you available for exchanges?
            </h3>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              {availabilityOptions.map((opt) => (
                <label
                  key={opt.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: availability.includes(opt.id) ? '1.5px solid #2563eb' : '1px solid #e5e7eb',
                    backgroundColor: availability.includes(opt.id) ? '#eff6ff' : '#ffffff',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontWeight: availability.includes(opt.id) ? 600 : 400,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={availability.includes(opt.id)}
                    onChange={() => handleAvailabilityToggle(opt.id)}
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>

          {/* Skills Offered Section */}
          <div
            style={{
              padding: '20px',
              backgroundColor: '#f8fafc',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              marginBottom: '28px',
            }}
          >
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#166534', margin: '0 0 12px 0' }}>
              🎓 Skills You Teach (Offered)
            </h3>

            {/* Add skill row */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '16px' }}>
              <select
                value={offeredSkillId}
                onChange={(e) => setOfferedSkillId(e.target.value)}
                style={{
                  padding: '9px 12px',
                  borderRadius: '6px',
                  border: '1px solid #d1d5db',
                  fontSize: '0.9rem',
                  flex: 1,
                  minWidth: '200px',
                }}
              >
                <option value="">Select a skill to teach...</option>
                {availableSkills.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} ({s.category})
                  </option>
                ))}
              </select>

              <select
                value={offeredLevel}
                onChange={(e) => setOfferedLevel(e.target.value)}
                style={{
                  padding: '9px 12px',
                  borderRadius: '6px',
                  border: '1px solid #d1d5db',
                  fontSize: '0.9rem',
                }}
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>

              <Button variant="secondary" onClick={handleAddOfferedSkill}>
                + Add Skill
              </Button>
            </div>

            {/* List */}
            {skillsOffered.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {skillsOffered.map((item) => (
                  <div
                    key={item.skill}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      backgroundColor: '#ffffff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '6px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontWeight: 600, color: '#1f2937' }}>{item.skillName}</span>
                      <SkillLevelBadge level={item.level} />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveOfferedSkill(item.skill)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#ef4444',
                        cursor: 'pointer',
                        fontSize: '1rem',
                        fontWeight: 'bold',
                      }}
                    >
                      × Remove
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#9ca3af', fontSize: '0.85rem', margin: 0 }}>
                No skills added yet. Select one above and click '+ Add Skill'.
              </p>
            )}
          </div>

          {/* Skills Wanted Section */}
          <div
            style={{
              padding: '20px',
              backgroundColor: '#f8fafc',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              marginBottom: '32px',
            }}
          >
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e40af', margin: '0 0 12px 0' }}>
              🎯 Skills You Want to Learn
            </h3>

            {/* Add skill row */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '16px' }}>
              <select
                value={wantedSkillId}
                onChange={(e) => setWantedSkillId(e.target.value)}
                style={{
                  padding: '9px 12px',
                  borderRadius: '6px',
                  border: '1px solid #d1d5db',
                  fontSize: '0.9rem',
                  flex: 1,
                  minWidth: '200px',
                }}
              >
                <option value="">Select a skill to learn...</option>
                {availableSkills.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} ({s.category})
                  </option>
                ))}
              </select>

              <select
                value={wantedLevel}
                onChange={(e) => setWantedLevel(e.target.value)}
                style={{
                  padding: '9px 12px',
                  borderRadius: '6px',
                  border: '1px solid #d1d5db',
                  fontSize: '0.9rem',
                }}
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>

              <Button variant="secondary" onClick={handleAddWantedSkill}>
                + Add Skill
              </Button>
            </div>

            {/* List */}
            {skillsWanted.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {skillsWanted.map((item) => (
                  <div
                    key={item.skill}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      backgroundColor: '#ffffff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '6px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontWeight: 600, color: '#1f2937' }}>{item.skillName}</span>
                      <SkillLevelBadge level={item.level} />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveWantedSkill(item.skill)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#ef4444',
                        cursor: 'pointer',
                        fontSize: '1rem',
                        fontWeight: 'bold',
                      }}
                    >
                      × Remove
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#9ca3af', fontSize: '0.85rem', margin: 0 }}>
                No desired skills added yet. Select one above and click '+ Add Skill'.
              </p>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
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
