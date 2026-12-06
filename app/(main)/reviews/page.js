'use client';

import { Suspense, useState, useEffect } from 'react';
import { ArrowLeft, Menu, Star, ThumbsUp, User, ShoppingBag, History, Loader2 } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import RatingOptionsModal from '../../components/UI/RatingOptionsModal';
import styles from './Reviews.module.css';
import { api } from '@/lib/api';

export default function ReviewsPage() {
  return (
    <Suspense fallback={<div className={styles.container}>Loading reviews...</div>}>
      <ReviewsContent />
    </Suspense>
  );
}

function ReviewsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialType = searchParams.get('type') || 'history';
  
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeType, setActiveType] = useState(initialType);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfileData = async () => {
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
        console.error('Failed to fetch profile/reviews:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfileData();
  }, [router]);

  const getTitle = () => {
    switch(activeType) {
      case 'vendor': return 'Rate the Vendor';
      case 'customer': return 'Rate the Customer';
      case 'product': return 'Rate the Product';
      case 'history': return 'Review History';
      default: return 'Review History';
    }
  };

  if (loading) return (
    <div className={styles.container}>
      <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
        <Loader2 className={styles.spinner} />
      </div>
    </div>
  );

  const allReviews = [
    ...(profile?.reviewsAsOwner || []).map(r => ({ ...r, role: 'Owner', rating: r.ownerRating, review: r.ownerReview, productTitle: r.productTitle })),
    ...(profile?.reviewsAsRenter || []).map(r => ({ ...r, role: 'Renter', rating: r.renterRating, review: r.renterReview }))
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className={styles.container}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={() => router.back()}>
          <ArrowLeft size={24} />
        </button>
        <h1 className={styles.title}>Ratings & Reviews</h1>
        <button className={styles.menuBtn} onClick={() => setIsMenuOpen(true)}>
          <Menu size={24} />
        </button>
      </div>

      <div className={styles.trustScoreBanner}>
        <div className={styles.trustText}>
           <span className={styles.trustLabel}>Your Trust Score</span>
           <div className={styles.scoreRow}>
             <span className={styles.scoreValue}>{profile?.avgOwnerRating?.toFixed(1) || '4.9'}</span>
             <div className={styles.starsWrapper}>
               <div className={styles.starsRow}>
                 {[1, 2, 3, 4, 5].map(i => (
                   <Star 
                     key={i} 
                     size={14} 
                     fill={i <= 5 ? "currentColor" : "none"} 
                     className={styles.starIcon} 
                   />
                 ))}
               </div>
               <div className={styles.reviewsCount}>{allReviews.length} reviews</div>
             </div>
           </div>
        </div>
        <div className={styles.trustIcon}>
          <ThumbsUp size={48} strokeWidth={1} />
        </div>
      </div>

      <div className={styles.content}>
        <h2 className={styles.sectionTitle}>{getTitle()}</h2>
        
        {activeType === 'history' && (
          <div className={styles.historyList}>
            {allReviews.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No reviews yet.</p>
            ) : allReviews.map((rev, idx) => (
              <div key={idx} className={styles.historyCard}>
                <div className={styles.historyHeader}>
                  <div className={styles.reviewerAvatar}>
                    <User size={18} />
                  </div>
                  <div className={styles.reviewerInfo}>
                    <div className={styles.reviewerName}>
                      {rev.role === 'Owner' ? (
                        <span><strong style={{color: '#7c3aed'}}>Customer:</strong> {rev.renterName}</span>
                      ) : (
                        <span><strong style={{color: '#7c3aed'}}>Owner:</strong> {rev.ownerName}</span>
                      )}
                    </div>
                    <div className={styles.rentedItem}>
                      Rented: {rev.productTitle || 'Item'}
                    </div>
                  </div>
                  <div className={styles.historyRating}>
                    <Star size={12} fill="currentColor" />
                    <span>{rev.rating}</span>
                  </div>
                </div>
                <p className={styles.reviewBody}>"{rev.review || 'No comment provided.'}"</p>
                <div className={styles.reviewDate}>
                  {new Date(rev.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeType !== 'history' && (
          <div className={styles.actionPlaceholder}>
            <p style={{ textAlign: 'center', marginBottom: '20px', color: 'var(--text-muted)' }}>
              To rate a specific {activeType}, please go to your 
              <strong> {activeType === 'customer' ? 'My Listings' : 'My Rentals'}</strong> dashboard 
              and select the completed rental.
            </p>
            <button 
              className={styles.primaryBtn}
              onClick={() => router.push(activeType === 'customer' ? '/my-listings' : '/my-rentals')}
            >
              Go to Dashboard
            </button>
          </div>
        )}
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


