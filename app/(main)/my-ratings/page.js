'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import RatingOptionsModal from '../../components/UI/RatingOptionsModal';
import styles from './MyRatings.module.css';
import { api, IMAGE_BASE_URL } from '@/lib/api';
import { Menu, ThumbsUp, ArrowLeft, Star, Loader2, User, Package, CheckCircle2, Clock } from 'lucide-react';

export default function MyRatingsPage() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeType, setActiveType] = useState('vendor');

  useEffect(() => {
    const fetchProfile = async () => {
      const storedUser = localStorage.getItem('user');
      if (!storedUser) {
        router.push('/login');
        return;
      }
      const u = JSON.parse(storedUser);
      try {
        const data = await api.get(`/users/profile/${u.userId || u.id}`);
        setProfile(data);
      } catch (err) {
        console.error('Failed to fetch ratings:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [router]);

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loaderWrapper}>
          <Loader2 className={styles.spinner} />
        </div>
      </div>
    );
  }

  const allReviews = [
    ...(profile?.reviewsAsOwner || []).map(r => ({ ...r, role: 'Owner' })),
    ...(profile?.reviewsAsRenter || []).map(r => ({ ...r, role: 'Renter' }))
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className={styles.container}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={() => router.back()}>
          <ArrowLeft size={24} />
        </button>
        <h1 className={styles.title}>Renter Profile</h1>
        <button className={styles.menuBtn} onClick={() => setIsMenuOpen(true)}>
          <Menu size={24} />
        </button>
      </div>

      <div className={styles.content}>
        <div className={styles.profileSection}>
          <div className={styles.avatarWrapper}>
            {profile?.profilePicture ? (
              <img src={profile.profilePicture} alt="Profile" className={styles.avatar} />
            ) : (
              <div className={styles.avatarPlaceholder}>
                <User size={48} />
              </div>
            )}
          </div>
          <h2 className={styles.userName}>{profile?.username || 'User'}</h2>
          <div className={styles.memberSince}>
            <Clock size={14} style={{ marginRight: '4px' }} />
            Member since {new Date(profile?.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
          </div>
        </div>

        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <Star size={20} className={styles.starIcon} />
            <span className={styles.statValue}>{profile?.avgRenterRating?.toFixed(1) || '4.8'}</span>
            <span className={styles.statLabel}>Rating</span>
          </div>
          <div className={styles.statCard}>
            <Package size={20} className={styles.boxIcon} />
            <span className={styles.statValue}>{allReviews.length}</span>
            <span className={styles.statLabel}>Total Rentals</span>
          </div>
          <div className={styles.statCard}>
            <CheckCircle2 size={20} className={styles.checkIcon} />
            <span className={styles.statValue}>100%</span>
            <span className={styles.statLabel}>On-time</span>
          </div>
        </div>

        {profile?.avgRenterRating >= 4.7 && (
          <div className={styles.promoBanner}>
            <div className={styles.promoIcon}>
               <CheckCircle2 size={24} />
            </div>
            <div className={styles.promoText}>
              <h3>Highly Rated Renter</h3>
              <p>This customer has a track record of returning items in excellent condition.</p>
            </div>
          </div>
        )}

        <div className={styles.reviewsSection}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              {activeType === 'vendor' ? 'Owner Feedbacks' : activeType === 'customer' ? 'Customer Feedbacks' : 'All Reviews'}
            </h2>
            <span className={styles.reviewsCount}>{allReviews.length} reviews</span>
          </div>

          <div className={styles.reviewsList}>
            {allReviews.length === 0 ? (
              <p className={styles.noReviews}>No reviews yet.</p>
            ) : allReviews.map((rev, idx) => (
              <div key={idx} className={styles.reviewCard}>
                <div className={styles.reviewHeader}>
                   <div className={styles.reviewerAvatar}>
                      <User size={20} />
                   </div>
                   <div className={styles.reviewerInfo}>
                      <div className={styles.reviewerName}>
                        {rev.role === 'Owner' ? (
                          <span><strong style={{color: '#7c3aed'}}>Customer:</strong> {rev.renterName}</span>
                        ) : (
                          <span><strong style={{color: '#7c3aed'}}>Owner:</strong> {rev.ownerName}</span>
                        )}
                      </div>
                      <div className={styles.rentedItem}>Rented: { rev.productTitle ||
      rev.product?.title ||
      rev.productName ||
      'No Product Name'}</div>
                   </div>
                   <div className={styles.reviewRating}>
                      <Star size={12} fill="currentColor" />
                      <span>{rev.role === 'Owner' ? rev.ownerRating : rev.renterRating}</span>
                   </div>
                </div>
                <p className={styles.reviewBody}>"{rev.role === 'Owner' ? rev.ownerReview : rev.renterReview}"</p>
                <div className={styles.reviewDate}>{new Date(rev.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <RatingOptionsModal 
        isOpen={isMenuOpen} 
        onClose={() => setIsMenuOpen(false)} 
        activeType={activeType}
        onSelect={(type) => setActiveType(type)}
      />
    </div>
  );
}

