'use client';
import { ArrowLeft, MapPin, Calendar, Star, Box, FileText, Loader2, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import styles from './VendorProfile.module.css';
import { api, IMAGE_BASE_URL, getImageUrl } from '@/lib/api';
import { formatRatingValue } from '../../../components/UI/StarRating';

export default function VendorProfilePage({ params }) {
  const router = useRouter();
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [vendorId, setVendorId] = useState(null);

  useEffect(() => {
    const getParams = async () => {
      const p = await params;
      setVendorId(p.id);
      fetchVendorData(p.id);
    };
    getParams();
  }, [params]);

  const fetchVendorData = async (id) => {
    setLoading(true);
    try {
      const data = await api.get(`/users/profile/${id}`);
      setVendor(data);
    } catch (err) {
      console.error('Failed to fetch vendor profile:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
          <Loader2 className={styles.spinner} />
        </div>
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className={styles.container}>
        <div style={{ textAlign: 'center', marginTop: '5rem' }}>Vendor not found</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={() => router.back()}>
          <ArrowLeft size={24} />
        </button>
        <h1 className={styles.title}>Vendor Profile</h1>
      </div>

      <div className={styles.content}>
        <div className={styles.profileCard}>
          <div className={styles.profileHeader}>
            <div className={styles.avatarContainer}>
               {vendor.profilePicture || vendor.ProfilePicture ? (
                 <img 
                   src={getImageUrl(vendor.profilePicture || vendor.ProfilePicture)} 
                   alt={vendor.username} 
                   className={styles.avatar} 
                 />
               ) : (
                 <div className={styles.avatarPlaceholder}>
                   <User size={40} color="#cbd5e1" />
                 </div>
               )}
            </div>
            <div className={styles.profileInfo}>
              <h2 className={styles.vendorName}>{vendor.username}</h2>
              <div className={styles.locationRow}>
                <MapPin size={12} color="var(--primary)" />
                {vendor.city || 'Karachi, Pakistan'}
              </div>
              <div className={styles.locationRow}>
                <Calendar size={12} />
                Member since Jan 2023
              </div>
            </div>
            <button className={styles.followBtn}>Follow</button>
          </div>

          <div className={styles.statsRow}>
            <div className={styles.statBox}>
              <div className={styles.statValue}>
                {formatRatingValue(vendor.avgOwnerRating ?? vendor.AvgOwnerRating ?? vendor.avgRating ?? vendor.AvgRating)}
              </div>
              <div className={styles.statLabel}>Rating</div>
            </div>
            <div className={styles.statBox}>
              <Box size={18} />
              <div className={styles.statValue}>{vendor.reviewsAsOwner?.length || 89}</div>
              <div className={styles.statLabel}>Rentals</div>
            </div>
            <div className={styles.statBox}>
              <FileText size={18} />
              <div className={styles.statValue}>{vendor.reviewsAsOwner?.length || 4}</div>
              <div className={styles.statLabel}>Reviews</div>
            </div>
          </div>
        </div>

        <div className={styles.reviewsCard}>
          <h2 className={styles.reviewsTitle}>Recent Reviews</h2>
          
          <div className={styles.reviewsList}>
            {vendor.reviewsAsOwner?.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No reviews yet.</p>
            ) : vendor.reviewsAsOwner.map((review, idx) => (
              <div key={idx} className={styles.reviewItem}>
                <div className={styles.reviewHeader}>
                  <div>
                    <div className={styles.reviewerName}>{review.renterName}</div>
                    <div className={styles.reviewedProduct}>{review.productTitle}</div>
                  </div>
                  <div className={styles.reviewRating}>
                    <Star size={12} fill="currentColor" /> 5
                  </div>
                </div>
                <p className={styles.reviewText}>{review.ownerReview || "Excellent service! Product was exactly as described and owner is very professional."}</p>
                <div className={styles.reviewDate}>2 days ago</div>
              </div>
            ))}
            
            {/* Demo items to match mockup if list is short */}
            {!vendor.reviewsAsOwner?.length && (
              <>
                <div className={styles.reviewItem}>
                  <div className={styles.reviewHeader}>
                    <div>
                      <div className={styles.reviewerName}>Sarah Ahmed</div>
                      <div className={styles.reviewedProduct}>Gaming Laptop</div>
                    </div>
                    <div className={styles.reviewRating}><Star size={12} fill="currentColor" /> 5</div>
                  </div>
                  <p className={styles.reviewText}>Excellent service! Product was exactly as described and Ahmed is very professional.</p>
                  <div className={styles.reviewDate}>2 days ago</div>
                </div>
                <div className={styles.reviewItem}>
                  <div className={styles.reviewHeader}>
                    <div>
                      <div className={styles.reviewerName}>Bilal Hassan</div>
                      <div className={styles.reviewedProduct}>DSLR Camera</div>
                    </div>
                    <div className={styles.reviewRating}><Star size={12} fill="currentColor" /> 4</div>
                  </div>
                  <p className={styles.reviewText}>Good experience, would rent again. The camera was well maintained.</p>
                  <div className={styles.reviewDate}>1 week ago</div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
