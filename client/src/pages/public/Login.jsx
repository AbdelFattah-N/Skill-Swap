import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';
import { useAuth } from '../../hooks/useAuth';
import { Button, Input, Toast } from '../../components/common';
import { Eye, EyeOff, ArrowLeftRight } from 'lucide-react';
import './Login.css';

export const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState(null);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.id]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.id]: '', general: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!formData.email.trim()) errs.email = 'Email is required';
    if (!formData.password) errs.password = 'Password is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    setErrors({});
    try {
      const res = await axiosInstance.post('/auth/login', formData);
      if (res.data?.success) {
        const { user } = res.data.data;
        login(user);
        setToast({ message: 'Login successful! Welcome back.', type: 'success' });
        const target =
          user?.role === 'admin' || user?.role === 'moderator' ? '/admin' : '/matches';
        setTimeout(() => navigate(target), 500);
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid credentials. Please try again.';
      setErrors({ general: msg });
      setToast({ message: msg, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-page__container">
        {/* Logo */}
        <div className="login-page__header">
          <div className="login-page__logo-icon">
            <ArrowLeftRight style={{ width: '1.5rem', height: '1.5rem' }} />
          </div>
          <h1 className="login-page__title">
            Skill<span className="login-page__title-highlight">Swap</span>
          </h1>
          <p className="login-page__subtitle">Sign in to your account</p>
        </div>

        {/* Card */}
        <div className="login-page__card">
          {errors.general && (
            <div className="login-page__error">
              {errors.general}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="login-page__form">
            <Input
              id="email"
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
              required
              autoComplete="email"
            />

            <Input
              id="password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
              required
              autoComplete="current-password"
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="login-page__toggle-btn"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff style={{ width: '1rem', height: '1rem' }} /> : <Eye style={{ width: '1rem', height: '1rem' }} />}
                </button>
              }
            />

            <Button
              type="submit"
              variant="primary"
              fullWidth
              size="lg"
              loading={loading}
              style={{ marginTop: '0.5rem' }}
            >
              Sign In
            </Button>
          </form>

          <p className="login-page__footer-text">
            Don't have an account?{' '}
            <Link to="/register" className="login-page__link">
              Register here
            </Link>
          </p>
        </div>
      </div>

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
};
