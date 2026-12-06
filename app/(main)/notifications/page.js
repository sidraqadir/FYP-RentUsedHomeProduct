'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Bell, CheckCheck, Loader2, ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './Notifications.module.css';
import { api } from '@/lib/api';

export default function NotificationsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      router.push('/login');
      return;
    }
    const u = JSON.parse(storedUser);
    setUser(u);
    fetchNotifications(u.id || u.userId);
  }, []);

  const fetchNotifications = async (userId) => {
    setLoading(true);
    try {
      const data = await api.get(`/Notifications/${userId}`);
      setNotifications(data);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAllRead = async () => {
    if (!user) return;
    try {
      await api.put(`/Notifications/mark-all-read/${user.id || user.userId}`, {});
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const handleMarkSingleRead = async (id) => {
    try {
      await api.put(`/Notifications/mark-read/${id}`, {});
      setNotifications(prev => prev.map(n => n.notificationId === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={styles.container}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={() => router.back()}>
          <ArrowLeft size={22} />
        </button>
        <h1 className={styles.title}>Notifications</h1>
        {notifications.some(n => !n.isRead) ? (
          <button className={styles.markAllBtn} onClick={handleMarkAllRead}>
            Mark all read
          </button>
        ) : (
          <div style={{ width: 60 }}></div>
        )}
      </div>

      <div className={styles.listContainer}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
            <Loader2 className={styles.spinner} size={32} color="var(--primary)" />
          </div>
        ) : notifications.length === 0 ? (
          <div className={styles.emptyState}>
            <Bell size={54} color="#cbd5e1" />
            <h2 className={styles.emptyTitle}>No Notifications</h2>
            <p>When an item in your wishlist becomes available for rent, you'll receive real-time alerts here!</p>
          </div>
        ) : (
          notifications.map(item => (
            <div 
              key={item.notificationId} 
              className={`${styles.notificationCard} ${!item.isRead ? styles.unread : ''}`}
              onClick={() => !item.isRead && handleMarkSingleRead(item.notificationId)}
            >
              <div className={styles.iconWrapper}>
                <Sparkles size={20} />
              </div>

              <div className={styles.contentWrapper}>
                <div className={styles.headerRow}>
                  <span className={styles.notificationTitle}>{item.title}</span>
                  <span className={styles.time}>{formatTime(item.createdAt)}</span>
                </div>

                <p className={styles.message}>{item.message}</p>

                {item.productId && (
                  <div className={styles.actionRow}>
                    <Link 
                      href={`/product/${item.productId}`} 
                      className={styles.viewBtn}
                      onClick={() => handleMarkSingleRead(item.notificationId)}
                    >
                      View & Book Now <ArrowRight size={14} />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
