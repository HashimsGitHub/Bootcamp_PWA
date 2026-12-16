import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HomeIcon } from '../components/Icons';
import { APP_NAME, APP_TAGLINE } from '../config';
import '../styles/auth.css';

const AuthPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await login(username, pin);
      } else {
        if (pin.length !== 4 || !/^\d+$/.test(pin)) {
          throw new Error('PIN must be exactly 4 digits');
        }
        await register(username, pin);
      }
      navigate('/home');
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (login: boolean) => {
    setIsLogin(login);
    setError('');
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-brand">
          <span className="brand-mark brand-mark-lg">
            <HomeIcon size={26} />
          </span>
          <h1>{APP_NAME}</h1>
          <p className="auth-subtitle">{APP_TAGLINE}</p>
        </div>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={isLogin}
            className={`tab ${isLogin ? 'active' : ''}`}
            onClick={() => switchMode(true)}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isLogin}
            className={`tab ${!isLogin ? 'active' : ''}`}
            onClick={() => switchMode(false)}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="pin">4-digit PIN</label>
            <input
              id="pin"
              type="password"
              inputMode="numeric"
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
              placeholder="••••"
              required
            />
          </div>

          {error && (
            <div className="error-message" role="alert">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? 'Please wait…' : isLogin ? 'Sign In' : 'Create account'}
          </button>
        </form>

        <p className="auth-note">
          {isLogin ? (
            <>New here? <button type="button" className="link-btn" onClick={() => switchMode(false)}>Create an account</button></>
          ) : (
            <>Already registered? <button type="button" className="link-btn" onClick={() => switchMode(true)}>Sign in</button></>
          )}
        </p>
      </div>
    </div>
  );
};

export default AuthPage;
