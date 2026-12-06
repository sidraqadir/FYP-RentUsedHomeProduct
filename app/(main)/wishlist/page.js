'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Heart, Bell, Trash2, Loader2, ArrowRight, Package } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './Wishlist.module.css';
import { api, getImageUrl } from '@/lib/api';

export default function WishlistPage() {
  const router = useRouter();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'available', 'rented'
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      router.push('/login');
      return;
    }
    const u = JSON.parse(storedUser);
    setUser(u);
    fetchWishlist(u.id || u.userId);
  }, []);

  const fetchWishlist = async (userId) => {
    setLoading(true);
    try {
      const data = await api.get(`/Wishlist/${userId}`);
      setWishlist(data);
    } catch (err) {
      console.error('Failed to fetch wishlist:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (productId) => {
    if (!user) return;
    try {
      await api.delete(`/Wishlist/${user.id || user.userId}/${productId}`);
      setWishlist(prev => prev.filter(item => item.product?.productId !== productId));
    } catch (err) {
      alert(err.message || 'Failed to remove from wishlist');
    }
  };

  const filteredItems = wishlist.filter(item => {
    if (activeTab === 'available') return item.product?.status === 'Available';
    if (activeTab === 'rented') return item.product?.status !== 'Available';
    return true;
  });

  return (
    <div className={styles.container}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={() => router.back()}>
          <ArrowLeft size={22} />
        </button>
        <h1 className={styles.title}>My Wishlist</h1>
        <div style={{ width: 22 }}></div>
      </div>

      <div className={styles.tabsContainer}>
        <button 
          className={`${styles.tab} ${activeTab === 'all' ? styles.active : ''}`}
          onClick={() => setActiveTab('all')}
        >
          All ({wishlist.length})
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'available' ? styles.active : ''}`}
          onClick={() => setActiveTab('available')}
        >
          Available Now ({wishlist.filter(w => w.product?.status === 'Available').length})
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'rented' ? styles.active : ''}`}
          onClick={() => setActiveTab('rented')}
        >
          Rented (Alerts Active 🔔) ({wishlist.filter(w => w.product?.status !== 'Available').length})
        </button>
      </div>

      <div className={styles.listContainer}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
            <Loader2 className={styles.spinner} size={32} color="var(--primary)" />
          </div>
        ) : filteredItems.length === 0 ? (
          <div className={styles.emptyState}>
            <Heart size={54} color="#cbd5e1" />
            <h2 className={styles.emptyTitle}>Your Wishlist is Empty</h2>
            <p>Save items you're interested in, and we'll alert you the moment rented items become available!</p>
            <Link href="/home" className={styles.browseBtn}>
              Explore Products
            </Link>
          </div>
        ) : (
          filteredItems.map(item => {
            const product = item.product || {};
            const isAvailable = product.status === 'Available';

            return (
              <div key={item.wishlistId} className={styles.wishlistCard}>
                <div className={styles.cardHeader}>
                  <div className={styles.imageWrapper}>
                    <img 
                      src={getImageUrl(product)} 
                      alt={product.title} 
                    />
                    <span className={`${styles.statusBadge} ${isAvailable ? styles.statusAvailable : styles.statusRented}`}>
                      {product.status || 'Available'}
                    </span>
                  </div>

                  <div className={styles.cardBody}>
                    <div>
                      <h2 className={styles.productTitle}>{product.title}</h2>
                      <div className={styles.categoryTag}>{product.categoryName} • Condition {product.condition}/10</div>
                      <div className={styles.priceTag}>Rs. {product.pricePerDay?.toLocaleString()}/day</div>
                    </div>

                    {!isAvailable && (
                      <div className={styles.alertBox}>
                        <Bell size={14} />
                        <span>Availability alert active</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className={styles.cardActions}>
                  <button 
                    className={styles.removeBtn}
                    onClick={() => handleRemove(product.productId)}
                    title="Remove from wishlist"
                  >
                    <Trash2 size={16} /> Remove
                  </button>

                  <Link 
                    href={`/product/${product.productId}`}
                    className={styles.rentBtn}
                    style={{ background: isAvailable ? 'var(--primary)' : '#64748b' }}
                  >
                    {isAvailable ? 'Rent Now' : 'View Details'} <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
