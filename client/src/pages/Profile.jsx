import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Mail, Clock, BookOpen, Target, Edit3, Search } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import { useAuth } from '../hooks/useAuth';
import { Spinner, Button, SkillLevelBadge } from '../components/common';
import { ReviewList, StarRating } from '../components/review';
import './Profile.css';

export const Profile = () => {
  const { userId } = useParams();
  const { user: currentUser } = useAuth();

  const [profileUser, setProfileUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isOwnProfile = currentUser?._id === userId;

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError('');
      try {
        const endpoint = isOwnProfile ? '/users/me' : `/users/${userId}`;
        const res = await axiosInstance.get(endpoint);
        if (res.data?.success) {
          setProfileUser(res.data.data.user);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load user profile');
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchProfile();
    }
  }, [userId, isOwnProfile]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Spinner size={36} />
      </div>
    );
  }

  if (error || !profileUser) {
    return (
      <div style={{ maxWidth: '32rem', margin: '3rem auto', padding: '0 1rem', textAlign: 'center' }}>
        <div style={{ backgroundColor: 'var(--color-danger-50)', border: '1px solid var(--color-danger-200)', color: 'var(--color-danger-700)', padding: '1rem', borderRadius: 'var(--radius-xl)', marginBottom: '1rem', fontSize: '0.875rem' }}>
          {error || 'User profile could not be found'}
        </div>
        <Link to="/" style={{ textDecoration: 'none' }}>
          <Button variant="secondary">Back to Home</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="profile-page">
      {/* Profile Header Card */}
      <div className="profile-page__header-card">
        <div className="profile-page__top-row">
          <div className="profile-page__user-info">
            <div className="profile-page__avatar">
              {profileUser.avatar ? (
                <img
                  src={profileUser.avatar}
                  alt={profileUser.name || 'User'}
                  className="profile-page__avatar-img"
                />
              ) : profileUser.name ? (
                profileUser.name.charAt(0).toUpperCase()
              ) : (
                'U'
              )}
            </div>
            <div>
              <h1 className="profile-page__name">
                {profileUser.name}
              </h1>
              <p className="profile-page__detail-row">
                <MapPin style={{ width: '1rem', height: '1rem', color: 'var(--color-gray-400)', flexShrink: 0 }} />
                <span>{profileUser.location || 'No location specified'}</span>
              </p>
              {/* Privacy: only show email to account owner */}
              {isOwnProfile && profileUser.email && (
                <p className="profile-page__detail-row">
                  <Mail style={{ width: '1rem', height: '1rem', color: 'var(--color-gray-400)', flexShrink: 0 }} />
                  <span>{profileUser.email}</span>
                </p>
              )}
              {/* Rating Summary */}
              <div className="profile-page__rating-row">
                <StarRating rating={profileUser.avgRating || 0} readOnly size={16} showNumber />
                <span style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)' }}>
                  ({profileUser.totalReviews || 0} {profileUser.totalReviews === 1 ? 'review' : 'reviews'})
                </span>
              </div>
            </div>
          </div>

          <div>
            {isOwnProfile ? (
              <Link to="/profile/edit" style={{ textDecoration: 'none' }}>
                <Button variant="primary" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                  <Edit3 style={{ width: '1rem', height: '1rem' }} />
                  Edit Profile
                </Button>
              </Link>
            ) : (
              <Link to="/matches" style={{ textDecoration: 'none' }}>
                <Button variant="primary" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                  <Search style={{ width: '1rem', height: '1rem' }} />
                  Find Compatible Matches
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Bio */}
        <div className="profile-page__section">
          <h3 className="profile-page__section-title">
            About Me
          </h3>
          <p className="profile-page__section-content">
            {profileUser.bio || 'No biography provided yet.'}
          </p>
        </div>

        {/* Availability */}
        <div style={{ marginTop: '1.25rem' }}>
          <h3 className="profile-page__section-title">
            Availability
          </h3>
          <div className="profile-page__avail-tags">
            {profileUser.availability && profileUser.availability.length > 0 ? (
              profileUser.availability.map((slot) => (
                <span
                  key={slot}
                  className="profile-page__avail-tag"
                >
                  <Clock style={{ width: '0.875rem', height: '0.875rem', color: 'var(--color-gray-500)' }} />
                  {slot.replace('-', ' ')}
                </span>
              ))
            ) : (
              <span style={{ color: 'var(--color-gray-400)', fontSize: '0.875rem' }}>Flexible / Not specified</span>
            )}
          </div>
        </div>
      </div>

      {/* Skills Sections */}
      <div className="profile-page__skills-grid">
        {/* Skills Offered */}
        <div className="profile-page__skill-card">
          <div className="profile-page__skill-card-header">
            <h2 className="profile-page__skill-card-title profile-page__skill-card-title--teach">
              <BookOpen style={{ width: '1.25rem', height: '1.25rem', color: 'var(--color-success)' }} />
              Skills I Can Teach
            </h2>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)' }}>
              {profileUser.skillsOffered?.length || 0} skills
            </span>
          </div>

          {profileUser.skillsOffered && profileUser.skillsOffered.length > 0 ? (
            <div className="profile-page__skill-list">
              {profileUser.skillsOffered.map((item, idx) => (
                <div
                  key={idx}
                  className="profile-page__skill-item profile-page__skill-item--teach"
                >
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--color-success-800)', fontSize: '0.875rem' }}>
                      {item.skill?.name || 'Unknown Skill'}
                    </div>
                    {item.skill?.category && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-success-700)', marginTop: '0.125rem' }}>
                        {item.skill.category}
                      </div>
                    )}
                  </div>
                  <SkillLevelBadge level={item.level} />
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--color-gray-400)', fontSize: '0.875rem', margin: 0 }}>
              No teaching skills listed yet.
            </p>
          )}
        </div>

        {/* Skills Wanted */}
        <div className="profile-page__skill-card">
          <div className="profile-page__skill-card-header">
            <h2 className="profile-page__skill-card-title profile-page__skill-card-title--learn">
              <Target style={{ width: '1.25rem', height: '1.25rem', color: 'var(--color-primary)' }} />
              Skills I Want to Learn
            </h2>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)' }}>
              {profileUser.skillsWanted?.length || 0} skills
            </span>
          </div>

          {profileUser.skillsWanted && profileUser.skillsWanted.length > 0 ? (
            <div className="profile-page__skill-list">
              {profileUser.skillsWanted.map((item, idx) => (
                <div
                  key={idx}
                  className="profile-page__skill-item profile-page__skill-item--learn"
                >
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--color-primary-800)', fontSize: '0.875rem' }}>
                      {item.skill?.name || 'Unknown Skill'}
                    </div>
                    {item.skill?.category && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-primary-700)', marginTop: '0.125rem' }}>
                        {item.skill.category}
                      </div>
                    )}
                  </div>
                  <SkillLevelBadge level={item.level} />
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--color-gray-400)', fontSize: '0.875rem', margin: 0 }}>
              No learning goals listed yet.
            </p>
          )}
        </div>
      </div>

      {/* Reviews & Feedback Section */}
      <ReviewList userId={profileUser._id} />
    </div>
  );
};
