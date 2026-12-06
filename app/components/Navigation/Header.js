'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Home, PlusSquare, Heart, Bell, ShieldCheck } from 'lucide-react';
import { api } from '@/lib/api';

import styles from './Header.module.css';

export default function Header() {
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsLoggedIn(!!token);

    if (token) {
      try {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          const u = JSON.parse(storedUser);
          const userId = u.id || u.userId;
          if (userId) {
            api.get(`/Notifications/unread-count/${userId}`)
              .then(data => {
                if (data && typeof data.unreadCount === 'number') {
                  setUnreadCount(data.unreadCount);
                }
              })
              .catch(err => console.error('Failed to fetch unread notifications count:', err));
          }
        }
      } catch (e) {
        console.error(e);
      }
    }
  }, [pathname]);

  const navItems = [
    { name: 'Home', path: '/home', icon: Home },
    { name: 'Inspector Hub', path: '/inspector-portal', icon: ShieldCheck },
    { name: 'Add Product', path: '/add-product', icon: PlusSquare },
    { name: 'Wishlist', path: '/wishlist', icon: Heart },
  ];

  return (
    <header className={styles.header}>
      <div className={`${styles.navContainer} container`}>
        <Link href="/home" className={styles.logo}>
          EasyRent
        </Link>

        <nav className={styles.navLinks}>
          {isLoggedIn ? (
            <>
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`${styles.navLink} ${pathname === item.path ? styles.active : ''}`}
                >
                  <item.icon size={20} />
                  <span>{item.name}</span>
                </Link>
              ))}
              <Link
                href="/notifications"
                className={`${styles.navLink} ${pathname === '/notifications' ? styles.active : ''}`}
                title="Notifications"
              >
                <div className={styles.bellWrapper}>
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className={styles.badge}>
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </div>
                <span>Notifications</span>
              </Link>
              
              <Link href="/profile" className={styles.profileBtn}>
                <img 
                  src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80" 
                  alt="Profile" 
                  className={styles.avatar} 
                />
                My Profile
              </Link>
            </>
          ) : (
            <Link href="/login" className={styles.signInBtn}>
              Sign In
            </Link>
          )}
        </nav>

      </div>
    </header>
  );
}

