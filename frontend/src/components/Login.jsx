import React, { useState } from 'react';
import { LogIn } from 'lucide-react';

export default function Login({ onLoginSuccess, setView, showNotification }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      showNotification('Please fill in all fields.', 'error');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/token/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        throw new Error('Invalid username or password.');
      }

      const data = await response.json();
      const accessToken = data.access;
      const refreshToken = data.refresh;

      // Detect if user is staff by making a dummy POST request to /api/menu/ with empty object.
      // 400 Bad Request = Staff (passed permission check, failed on validation)
      // 403 Forbidden = Customer (failed permission check)
      const staffCheckRes = await fetch('/api/menu/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({}),
      });

      const isStaff = staffCheckRes.status === 400;

      onLoginSuccess({
        username,
        is_staff: isStaff,
        access: accessToken,
        refresh: refreshToken,
      });

      showNotification('Logged in successfully!', 'success');
      setView('menu');
    } catch (err) {
      showNotification(err.message || 'Login failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card glass-panel">
        <div className="auth-header">
          <h2>Welcome Back</h2>
          <p>Please enter your details to sign in</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: '10px' }}>
            <LogIn size={18} />
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="auth-footer">
          Don't have an account?{' '}
          <span onClick={() => setView('register')}>Sign Up</span>
        </div>
      </div>
    </div>
  );
}
