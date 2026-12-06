'use client';
import { useState, useEffect } from 'react';
import { Home, PlusSquare, Heart, Bell, User, LogOut, ChevronRight, ShieldCheck, Repeat } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import styles from './Sidebar.module.css';
import { api } from '@/lib/api';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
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
            .catch(err => console.error('Failed to fetch unread count:', err));
        }
      }
    } catch (e) {
      console.error(e);
    }
  }, [pathname]);

  const menuItems = [
    { name: 'Home', icon: Home, path: '/home' },
    { name: 'Inspector Hub (3rd Person)', icon: ShieldCheck, path: '/inspector-portal' },
    { name: 'Wishlist', icon: Heart, path: '/wishlist' },
    { name: 'Notifications', icon: Bell, path: '/notifications' },
    { name: 'Add Product', icon: PlusSquare, path: '/add-product' },
    { name: 'My Profile', icon: User, path: '/profile' },
    { name: 'My Listings', icon: ChevronRight, path: '/my-listings' },
    { name: 'My Rentals', icon: ChevronRight, path: '/my-rentals' },
    { name: 'Recurring Bookings', icon: Repeat, path: '/recurring-bookings' },
  ];

  const handleLogout = () => {
    localStorage.clear();
    router.push('/login');
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <span className={styles.easy}>Easy</span>
        <span className={styles.rent}>Rent</span>
      </div>

      <nav className={styles.nav}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path;
          return (
            <Link 
              key={item.path} 
              href={item.path} 
              className={`${styles.navItem} ${isActive ? styles.active : ''}`}
            >
              <div className={styles.iconWrapper}>
                <Icon size={20} />
              </div>
              <span className={styles.navText}>{item.name}</span>
              {item.name === 'Notifications' && unreadCount > 0 && (
                <span className={styles.sidebarBadge}>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <button className={styles.logoutBtn} onClick={handleLogout}>
        <div className={styles.iconWrapper}>
          <LogOut size={20} />
        </div>
        <span className={styles.navText}>Logout</span>
      </button>
    </aside>
  );
}

