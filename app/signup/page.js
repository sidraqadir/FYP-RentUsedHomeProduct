'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, Eye, EyeOff, Package, User, Phone, CreditCard, MapPin, ChevronDown } from 'lucide-react';
import styles from '../auth.module.css';
import { api } from '@/lib/api';
import { PAKISTANI_CITIES } from '@/lib/constants';

export default function SignupPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    city: '',
    phoneNo: '',
    cnic: '',
    role: 'Customer'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    // PHONE VALIDATION (11 digits max)
    if (name === 'phoneNo') {
      if (value.length > 11) return;
      if (!/^\d*$/.test(value)) return;
    }

    // CNIC AUTO FORMAT (XXXXX-XXXXXXX-X)
    if (name === 'cnic') {
      let val = value.replace(/\D/g, '');

      if (val.length > 5) {
        val = val.slice(0, 5) + '-' + val.slice(5);
      }
      if (val.length > 13) {
        val = val.slice(0, 13) + '-' + val.slice(13, 14);
      }

      if (val.length > 15) return;

      setFormData(prev => ({ ...prev, [name]: val }));
      return;
    }

    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const registration = await api.post('/Users/register', {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        city: formData.city,
        phoneNo: formData.phoneNo,
        cnic: formData.cnic,
        role: formData.role
      });

      setSuccess('Account created successfully!');

      setTimeout(() => {
        router.push(formData.role === 'Courier' ? `/courier-setup?userId=${registration.userId}` : '/login');
      }, 1500);

    } catch (err) {
      setError(err.message || 'Registration failed. Please check your details.');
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
          <Link href="/login" className={styles.toggleBtn} style={{ textAlign: 'center' }}>
            Login
          </Link>
          <Link href="/signup" className={`${styles.toggleBtn} ${styles.active}`} style={{ textAlign: 'center' }}>
            Sign Up
          </Link>
        </div>

        <form onSubmit={handleSignup} className={styles.formGroup}>

          {error && (
            <p className={styles.errorText} style={{ color: '#ff4d4d', fontSize: '0.875rem', textAlign: 'center', marginBottom: '1rem' }}>
              {error}
            </p>
          )}

          {success && (
            <p style={{ color: 'green', fontSize: '0.875rem', textAlign: 'center', marginBottom: '1rem' }}>
              {success}
            </p>
          )}

          <div className={styles.inputWrapper}>
            <User className={styles.inputIcon} />
            <input
              name="username"
              type="text"
              placeholder="Full Name"
              className={styles.input}
              required
              value={formData.username}
              onChange={handleChange}
            />
          </div>

          <div className={styles.inputWrapper}>
  <Phone className={styles.inputIcon} />
  <input
    name="phoneNo"
    type="tel"
    placeholder="03XX-XXXXXXX"
    className={styles.input}
    required
    value={formData.phoneNo}
    onChange={(e) => {
      const value = e.target.value.replace(/\D/g, ''); // only numbers allow
      if (value.length <= 11) {
        setFormData(prev => ({ ...prev, phoneNo: value }));
      }
    }}
    minLength={11}
    maxLength={11}
  />
</div>

          <div className={styles.inputWrapper}>
            <CreditCard className={styles.inputIcon} />
            <input
              name="cnic"
              type="text"
              placeholder="CNIC (XXXXX-XXXXXXX-X)"
              className={styles.input}
              required
              value={formData.cnic}
              onChange={handleChange}
            />
          </div>

          <div className={styles.inputWrapper}>
            <Mail className={styles.inputIcon} />
            <input
              name="email"
              type="email"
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
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              className={styles.input}
              required
              value={formData.password}
              onChange={handleChange}
            />
            {showPassword ? (
              <EyeOff className={styles.rightIcon} onClick={() => setShowPassword(false)} />
            ) : (
              <Eye className={styles.rightIcon} onClick={() => setShowPassword(true)} />
            )}
          </div>

          <div className={styles.selectWrapper}>
            <MapPin className={styles.inputIcon} />
            <select
              name="city"
              className={`${styles.input} ${styles.select}`}
              required
              value={formData.city}
              onChange={handleChange}
            >
              <option value="" disabled>Select City</option>
              {PAKISTANI_CITIES.map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
            <ChevronDown className={styles.rightIcon} style={{ pointerEvents: 'none' }} />
          </div>

          <div className={styles.selectWrapper}>
            <select name="role" className={`${styles.input} ${styles.select}`} value={formData.role} onChange={handleChange}>
              <option value="Customer">Customer / Owner</option>
              <option value="Courier">Courier</option>
            </select>
            <ChevronDown className={styles.rightIcon} style={{ pointerEvents: 'none' }} />
          </div>

          <button type="submit" className={styles.primaryBtn} disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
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
