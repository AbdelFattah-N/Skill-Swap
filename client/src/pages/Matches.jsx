import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import axiosInstance from '../api/axiosInstance';
import { MatchCard } from '../components/match/MatchCard';
import { Toast, EmptyState, CardSkeleton, Select, Button, Pagination } from '../components/common';
import { usePagination } from '../hooks';
import { Link } from 'react-router-dom';
import { Sparkles, RefreshCw, ArrowLeftRight, AlertCircle } from 'lucide-react';
import './Matches.css';

export const Matches = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const { page, limit, setPage, resetPage } = usePagination(1, 9);
  const [pagination, setPagination] = useState({ page: 1, limit: 9, total: 0, totalPages: 1 });

  const [availableSkills, setAvailableSkills] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSkill, setSelectedSkill] = useState('');
  const [selectedAvailability, setSelectedAvailability] = useState('');
  const [minScore, setMinScore] = useState('');
  const [sentRequestUserIds, setSentRequestUserIds] = useState(new Set());

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await axiosInstance.get('/categories');
      return res.data?.data?.categories || [];
    },
  });

  const fetchFiltersAndMatches = async () => {
    setLoading(true);
    setError('');
    try {
      const skillsRes = await axiosInstance.get('/skills');
      if (skillsRes.data?.success) setAvailableSkills(skillsRes.data.data.skills);

      const params = { page, limit };
      if (selectedCategory) params.category = selectedCategory;
      if (selectedSkill) params.skill = selectedSkill;
      if (selectedAvailability) params.availability = selectedAvailability;
      if (minScore) params.minScore = minScore;

      const matchesRes = await axiosInstance.get('/matches', { params });
      if (matchesRes.data?.success) {
        setMatches(matchesRes.data.data.matches);
        if (matchesRes.data.pagination) {
          setPagination(matchesRes.data.pagination);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load match suggestions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiltersAndMatches();
  }, [page, selectedCategory, selectedSkill, selectedAvailability, minScore]);

  const handleRequestSentSuccess = (userId) => {
    setSentRequestUserIds((prev) => new Set(prev).add(userId));
    setToast({
      message: 'Exchange request sent! Track it in your Requests dashboard.',
      type: 'success',
    });
  };

  const hasFilters = selectedCategory || selectedSkill || selectedAvailability || minScore;
  const filteredSkillOptions = selectedCategory
    ? availableSkills.filter((s) => s.category === selectedCategory)
    : availableSkills;

  return (
    <div className="matches-page">
      {/* Header */}
      <div className="matches-page__header">
        <div className="matches-page__top-row">
          <div>
            <h1 className="matches-page__title">Find Compatible Swap Partners</h1>
            <p className="matches-page__subtitle">
              Matched by mutual skills, proficiency levels, and schedule overlap.
            </p>
          </div>
          <Link to="/requests" style={{ textDecoration: 'none' }}>
            <Button variant="secondary" size="sm" style={{ flexShrink: 0, gap: '0.375rem' }}>
              <ArrowLeftRight style={{ width: '1rem', height: '1rem' }} />
              My Requests
            </Button>
          </Link>
        </div>

        {/* Filters */}
        <div className="matches-page__filters">
          <div className="matches-page__filter-col">
            <Select
              label="Filter by Category"
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setSelectedSkill('');
                resetPage();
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
          <div className="matches-page__filter-col">
            <Select
              label="Filter by Skill"
              value={selectedSkill}
              onChange={(e) => {
                setSelectedSkill(e.target.value);
                resetPage();
              }}
            >
              <option value="">All Skills</option>
              {filteredSkillOptions.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name} ({s.category})
                </option>
              ))}
            </Select>
          </div>
          <div className="matches-page__filter-col">
            <Select
              label="Filter by Availability"
              value={selectedAvailability}
              onChange={(e) => {
                setSelectedAvailability(e.target.value);
                resetPage();
              }}
            >
              <option value="">Any Availability</option>
              <option value="weekday-mornings">Weekday Mornings</option>
              <option value="weekday-evenings">Weekday Evenings</option>
              <option value="weekends">Weekends</option>
            </Select>
          </div>
          <div className="matches-page__filter-col">
            <Select
              label="Min Compatibility"
              value={minScore}
              onChange={(e) => {
                setMinScore(e.target.value);
                resetPage();
              }}
            >
              <option value="">Any Score</option>
              <option value="25">25%+</option>
              <option value="50">50%+</option>
              <option value="75">75%+</option>
            </Select>
          </div>
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSelectedCategory('');
                setSelectedSkill('');
                setSelectedAvailability('');
                setMinScore('');
                resetPage();
              }}
              style={{ flexShrink: 0, alignSelf: 'flex-end', gap: '0.25rem' }}
            >
              <RefreshCw style={{ width: '1rem', height: '1rem' }} />
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="matches-page__grid">
          {[1, 2, 3].map((n) => <CardSkeleton key={n} />)}
        </div>
      ) : error ? (
        <div className="matches-page__error-box">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', color: 'var(--color-danger)', marginBottom: '0.75rem' }}>
            <AlertCircle style={{ width: '1.25rem', height: '1.25rem' }} />
            <span style={{ fontWeight: 600 }}>Failed to load matches</span>
          </div>
          <p style={{ fontSize: '0.875rem', color: 'var(--color-gray-500)', marginBottom: '1rem' }}>{error}</p>
          <Button variant="secondary" onClick={fetchFiltersAndMatches}>
            <RefreshCw style={{ width: '1rem', height: '1rem', marginRight: '0.25rem' }} />
            Retry
          </Button>
        </div>
      ) : matches.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title={hasFilters ? 'No matches for this filter' : 'No compatible matches yet'}
          description={
            hasFilters
              ? 'Try removing filters or expand your profile with more skills.'
              : 'Add more teaching and learning skills to your profile to discover compatible partners!'
          }
          action={{
            label: hasFilters ? 'Reset Filters' : 'Update My Profile',
            to: hasFilters ? undefined : '/profile/edit',
            onClick: hasFilters
              ? () => {
                  setSelectedCategory('');
                  setSelectedSkill('');
                  setSelectedAvailability('');
                  setMinScore('');
                  resetPage();
                }
              : undefined,
          }}
        />
      ) : (
        <>
          <p className="matches-page__count">
            {pagination.total} {pagination.total === 1 ? 'match' : 'matches'} found
            {hasFilters && ' (filtered)'}
          </p>
          <div className="matches-page__grid">
            {matches.map((match) => (
              <MatchCard
                key={match.user._id}
                match={match}
                onSentSuccess={handleRequestSentSuccess}
                isAlreadyRequested={sentRequestUserIds.has(match.user._id)}
              />
            ))}
          </div>

          <div style={{ marginTop: '1.25rem', borderRadius: 'var(--radius-xl)', overflow: 'hidden', border: '1px solid var(--color-gray-200)' }}>
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              limit={pagination.limit}
              onPageChange={setPage}
              disabled={loading}
              itemLabel="matches"
            />
          </div>
        </>
      )}

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
};
