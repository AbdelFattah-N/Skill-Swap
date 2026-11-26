import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosInstance';
import { MatchCard } from '../components/match/MatchCard';
import { Spinner, Toast, Button, CardSkeleton } from '../components/common';
import { Link } from 'react-router-dom';

export const Matches = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  // Filter states
  const [availableSkills, setAvailableSkills] = useState([]);
  const [selectedSkill, setSelectedSkill] = useState('');
  const [selectedAvailability, setSelectedAvailability] = useState('');
  const [sentRequestUserIds, setSentRequestUserIds] = useState(new Set());

  const fetchFiltersAndMatches = async () => {
    setLoading(true);
    setError('');
    try {
      // 1. Fetch skills for filter dropdown
      const skillsRes = await axiosInstance.get('/skills');
      if (skillsRes.data?.success) {
        setAvailableSkills(skillsRes.data.data.skills);
      }

      // 2. Fetch matches with query params
      const params = {};
      if (selectedSkill) params.skill = selectedSkill;
      if (selectedAvailability) params.availability = selectedAvailability;

      const matchesRes = await axiosInstance.get('/matches', { params });
      if (matchesRes.data?.success) {
        setMatches(matchesRes.data.data.matches);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load match suggestions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiltersAndMatches();
  }, [selectedSkill, selectedAvailability]);

  const handleRequestSentSuccess = (userId) => {
    setSentRequestUserIds((prev) => new Set(prev).add(userId));
    setToast({
      message: 'Exchange request sent successfully! Track it in your Requests dashboard.',
      type: 'success',
    });
  };

  return (
    <div style={{ maxWidth: '1080px', margin: '30px auto', padding: '0 20px' }}>
      {/* Title & Filter Header */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          marginBottom: '24px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 700, margin: '0 0 6px 0', color: '#111827' }}>
              Find Compatible Swap Partners
            </h1>
            <p style={{ margin: 0, color: '#6b7280', fontSize: '0.95rem' }}>
              Matched using mutual skills, proficiency levels, and availability overlap.
            </p>
          </div>
          <Link to="/requests" style={{ textDecoration: 'none' }}>
            <Button variant="secondary">View My Requests →</Button>
          </Link>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ minWidth: '220px', flex: 1 }}>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#4b5563', marginBottom: '4px' }}>
              Filter by Skill:
            </label>
            <select
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                borderRadius: '6px',
                border: '1px solid #d1d5db',
                fontSize: '0.9rem',
              }}
            >
              <option value="">All Skills</option>
              {availableSkills.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name} ({s.category})
                </option>
              ))}
            </select>
          </div>

          <div style={{ minWidth: '200px', flex: 1 }}>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#4b5563', marginBottom: '4px' }}>
              Filter by Availability:
            </label>
            <select
              value={selectedAvailability}
              onChange={(e) => setSelectedAvailability(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                borderRadius: '6px',
                border: '1px solid #d1d5db',
                fontSize: '0.9rem',
              }}
            >
              <option value="">Any Availability</option>
              <option value="weekday-mornings">Weekday Mornings</option>
              <option value="weekday-evenings">Weekday Evenings</option>
              <option value="weekends">Weekends</option>
            </select>
          </div>

          {(selectedSkill || selectedAvailability) && (
            <div style={{ alignSelf: 'flex-end', marginBottom: '2px' }}>
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedSkill('');
                  setSelectedAvailability('');
                }}
              >
                Reset Filters
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : error ? (
        <div style={{ backgroundColor: '#fef2f2', color: '#b91c1c', padding: '16px', borderRadius: '8px', textAlign: 'center' }}>
          {error}
        </div>
      ) : matches.length === 0 ? (
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            padding: '48px 24px',
            textAlign: 'center',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          }}
        >
          <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🔍</div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#1f2937', margin: '0 0 8px 0' }}>
            No compatible matches found yet
          </h3>
          <p style={{ color: '#6b7280', maxWidth: '500px', margin: '0 auto 20px auto', fontSize: '0.95rem' }}>
            Try adding more skills to your profile (both teaching and learning) or expanding your availability slots to discover compatible partners!
          </p>
          <Link to="/profile/edit" style={{ textDecoration: 'none' }}>
            <Button variant="primary">Add More Skills to Profile</Button>
          </Link>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '24px',
          }}
        >
          {matches.map((match) => (
            <MatchCard
              key={match.user._id}
              match={match}
              onSentSuccess={handleRequestSentSuccess}
              isAlreadyRequested={sentRequestUserIds.has(match.user._id)}
            />
          ))}
        </div>
      )}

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
