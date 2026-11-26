import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import { useAuth } from '../hooks/useAuth';
import { Spinner, Button, SkillLevelBadge } from '../components/common';
import { ReviewList, StarRating } from '../components/review';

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
      <div style={{ maxWidth: '800px', margin: '40px auto', padding: '0 20px', textAlign: 'center' }}>
        <div style={{ backgroundColor: '#fef2f2', color: '#b91c1c', padding: '16px', borderRadius: '8px', marginBottom: '20px' }}>
          {error || 'User profile could not be found'}
        </div>
        <Link to="/" style={{ textDecoration: 'none' }}>
          <Button variant="secondary">Back to Home</Button>
        </Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '860px', margin: '30px auto', padding: '0 20px' }}>
      {/* Profile Header Card */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          padding: '32px',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          marginBottom: '24px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <div
              style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                backgroundColor: '#2563eb',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.75rem',
                fontWeight: 700,
              }}
            >
              {profileUser.name ? profileUser.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <h1 style={{ fontSize: '1.6rem', fontWeight: 700, margin: '0 0 4px 0', color: '#111827' }}>
                {profileUser.name}
              </h1>
              <p style={{ margin: 0, color: '#6b7280', fontSize: '0.95rem' }}>
                {profileUser.location ? `📍 ${profileUser.location}` : 'No location specified'}
              </p>
              {profileUser.email && (
                <p style={{ margin: '4px 0 0 0', color: '#6b7280', fontSize: '0.85rem' }}>
                  ✉️ {profileUser.email}
                </p>
              )}
              {/* Rating Summary */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                <StarRating rating={profileUser.avgRating || 0} readOnly size={16} showNumber />
                <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                  ({profileUser.totalReviews || 0} {profileUser.totalReviews === 1 ? 'review' : 'reviews'})
                </span>
              </div>
            </div>
          </div>

          <div>
            {isOwnProfile ? (
              <Link to="/profile/edit" style={{ textDecoration: 'none' }}>
                <Button variant="primary">Edit Profile</Button>
              </Link>
            ) : (
              <Link to="/matches" style={{ textDecoration: 'none' }}>
                <Button variant="primary">Find Compatible Matches</Button>
              </Link>
            )}
          </div>
        </div>

        {/* Bio */}
        <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid #f3f4f6' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#374151', margin: '0 0 8px 0' }}>
            About Me
          </h3>
          <p style={{ margin: 0, color: '#4b5563', lineHeight: 1.6 }}>
            {profileUser.bio || 'No biography provided yet.'}
          </p>
        </div>

        {/* Availability */}
        <div style={{ marginTop: '20px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#374151', margin: '0 0 8px 0' }}>
            Availability
          </h3>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {profileUser.availability && profileUser.availability.length > 0 ? (
              profileUser.availability.map((slot) => (
                <span
                  key={slot}
                  style={{
                    backgroundColor: '#f3f4f6',
                    color: '#374151',
                    padding: '4px 12px',
                    borderRadius: '6px',
                    fontSize: '0.85rem',
                    textTransform: 'capitalize',
                  }}
                >
                  🕒 {slot.replace('-', ' ')}
                </span>
              ))
            ) : (
              <span style={{ color: '#9ca3af', fontSize: '0.9rem' }}>Flexible / Not specified</span>
            )}
          </div>
        </div>
      </div>

      {/* Skills Sections */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '24px' }}>
        {/* Skills Offered */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#166534', margin: 0 }}>
              🎓 Skills I Can Teach
            </h2>
            <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>
              {profileUser.skillsOffered?.length || 0} skills
            </span>
          </div>

          {profileUser.skillsOffered && profileUser.skillsOffered.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {profileUser.skillsOffered.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    backgroundColor: '#f0fdf4',
                    border: '1px solid #dcfce7',
                    borderRadius: '8px',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, color: '#166534' }}>
                      {item.skill?.name || 'Unknown Skill'}
                    </div>
                    {item.skill?.category && (
                      <div style={{ fontSize: '0.75rem', color: '#15803d' }}>
                        {item.skill.category}
                      </div>
                    )}
                  </div>
                  <SkillLevelBadge level={item.level} />
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: '#9ca3af', fontSize: '0.9rem', margin: 0 }}>
              No teaching skills listed yet.
            </p>
          )}
        </div>

        {/* Skills Wanted */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#1e40af', margin: 0 }}>
              🎯 Skills I Want to Learn
            </h2>
            <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>
              {profileUser.skillsWanted?.length || 0} skills
            </span>
          </div>

          {profileUser.skillsWanted && profileUser.skillsWanted.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {profileUser.skillsWanted.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    backgroundColor: '#eff6ff',
                    border: '1px solid #dbeafe',
                    borderRadius: '8px',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, color: '#1e40af' }}>
                      {item.skill?.name || 'Unknown Skill'}
                    </div>
                    {item.skill?.category && (
                      <div style={{ fontSize: '0.75rem', color: '#2563eb' }}>
                        {item.skill.category}
                      </div>
                    )}
                  </div>
                  <SkillLevelBadge level={item.level} />
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: '#9ca3af', fontSize: '0.9rem', margin: 0 }}>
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
