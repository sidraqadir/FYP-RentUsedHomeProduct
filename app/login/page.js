'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, Eye, EyeOff, Package } from 'lucide-react';
import styles from '../auth.module.css';
import { api } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // FIXED INPUT HANDLER
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // FIXED LOGIN FUNCTION
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // A login request must never include a stale token from an old local
      // backend session. The cloud API accepts this request anonymously.
      localStorage.removeItem('token');
      const res = await api.post('/Users/login', {
        email: formData.email,
        password: formData.password
      }, { authenticated: false });

      if (!res?.token) {
        throw new Error('Invalid response from server');
      }

      // Save token
      localStorage.setItem('token', res.token);

      // Save user
      localStorage.setItem(
        'user',
        JSON.stringify({
          id: res.userId,
          name: res.username,
          email: res.email,
          city: res.city,
          phone: res.phone,
          role: res.role
        })
      );

      router.push(res.role === 'Courier' ? '/courier-dashboard' : '/home');
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.authContainer}>
      <div className={styles.logoSection}>
        <div className={styles.logoBox}>
          <Package />
        </div>
        <h1 className={styles.title}>Easy Rent</h1>
        <p className={styles.subtitle}>Your trusted rental marketplace</p>
      </div>

      <div className={styles.card}>
        <div className={styles.toggleContainer}>
          <Link href="/login" className={`${styles.toggleBtn} ${styles.active}`} style={{ textAlign: 'center' }}>
            Login
          </Link>
          <Link href="/signup" className={styles.toggleBtn} style={{ textAlign: 'center' }}>
            Sign Up
          </Link>
        </div>

        <form onSubmit={handleLogin} className={styles.formGroup}>
          {error && (
            <p style={{ color: 'red', textAlign: 'center', marginBottom: '10px' }}>
              {error}
            </p>
          )}

          <div className={styles.inputWrapper}>
            <Mail className={styles.inputIcon} />
            <input
              type="email"
              name="email"
              placeholder="Email"
              className={styles.input}
              required
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div className={styles.inputWrapper}>
            <Lock className={styles.inputIcon} />
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Password"
              className={styles.input}
              required
              value={formData.password}
              onChange={handleChange}
            />

            {showPassword ? (
              <EyeOff
                className={styles.rightIcon}
                onClick={() => setShowPassword(false)}
              />
            ) : (
              <Eye
                className={styles.rightIcon}
                onClick={() => setShowPassword(true)}
              />
            )}
          </div>

          <Link href="#" className={styles.forgotPassword}>
            Forgot Password?
          </Link>

          <button type="submit" className={styles.primaryBtn} disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>

          <button
            type="button"
            className={styles.secondaryBtn}
            onClick={() => router.push('/guest')}
          >
            Continue as Guest
          </button>
        </form>
      </div>
    </div>
  );
}
