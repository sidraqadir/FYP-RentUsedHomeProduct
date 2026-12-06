'use client';

import { useState, useEffect } from 'react';
import { CheckCircle, Calendar, User, ArrowLeft, Star, ChevronDown, Clock } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './BookRequest.module.css';
import { api, IMAGE_BASE_URL, getImageUrl } from '@/lib/api';

export default function BookRequestSuccessPage({ params }) {
  const router = useRouter();
  const [rental, setRental] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showReviews, setShowReviews] = useState(false);
  const [ownerReviews, setOwnerReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);

  useEffect(() => {
    const fetchRental = async () => {
      try {
        const id = (await params).id;
        const data = await api.get(`/Rental/${id}`);
        setRental(data);
      } catch (err) {
        console.error('Failed to fetch rental:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRental();
  }, [params]);

  const toggleReviews = async () => {
    if (!showReviews && ownerReviews.length === 0) {
      setLoadingReviews(true);
      try {
        const data = await api.get(`/users/profile/${rental.owner?.userId}`);
        setOwnerReviews(data.reviewsAsOwner || []);
      } catch (err) {
        console.error('Failed to fetch owner reviews:', err);
      } finally {
        setLoadingReviews(false);
      }
    }
    setShowReviews(!showReviews);
  };

  if (loading) return <div className={styles.container}><p>Loading...</p></div>;
  if (!rental) return <div className={styles.container}><p>Rental not found.</p></div>;

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatMemberSince = (dateStr) => {
    if (!dateStr) return 'Jan 2023';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const productImageUrl = getImageUrl(rental.product);

  return (
    <div className={styles.container}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={() => router.back()}>
          <ArrowLeft size={24} />
        </button>
      </div>

      <div className={styles.content}>
        <div className={styles.successHeader}>
          <div style={{ backgroundColor: '#22c55e', borderRadius: '50%', padding: '20px', marginBottom: '25px', boxShadow: '0 10px 20px rgba(34, 197, 94, 0.2)' }}>
            <CheckCircle color="white" size={60} />
          </div>
          <h1 className={styles.title}>Request Sent!</h1>
          <p className={styles.subtitle}>Your booking request has been sent to {rental.owner?.username}</p>
        </div>

        <div className={styles.card}>
          <div className={styles.imageWrapper}>
            {productImageUrl && (
              <img
                src={productImageUrl}
                alt={rental.product?.title}
                onError={(event) => { event.currentTarget.style.display = 'none'; }}
              />
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <h2 className={styles.productTitle}>{rental.product?.title}</h2>
            <div className={styles.totalBadge}>Total: Rs. {rental.totalAmount?.toLocaleString()}</div>
          </div>
          <div className={styles.price}>Rs. {rental.product?.pricePerDay?.toLocaleString()}<span>/day</span></div>

          <div className={styles.infoBlock}>
            <div className={styles.blockTitleRow}>
              <Calendar size={16} />
              <span>Rental Duration</span>
            </div>

            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Start Date:</span>
              <span className={styles.detailValue}>{formatDate(rental.startDate)}</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>End Date:</span>
              <span className={styles.detailValue}>{formatDate(rental.endDate)}</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Total Days:</span>
              <span className={styles.detailValueHighlight}>{Math.ceil((new Date(rental.endDate) - new Date(rental.startDate)) / (1000 * 60 * 60 * 24))} days</span>
            </div>
            <div className={styles.detailRow} style={{ marginTop: '5px', paddingTop: '5px', borderTop: '1px solid #e2e8f0' }}>
              <span className={styles.detailLabel} style={{ fontWeight: '700' }}>Total Amount:</span>
              <span className={styles.detailValueHighlight} style={{ fontSize: '16px' }}>Rs. {rental.totalAmount?.toLocaleString()}</span>
            </div>
          </div>

          <div className={styles.infoBlock}>
            <div className={styles.blockTitleRow}>
              <User size={16} />
              <span>Owner Information</span>
            </div>
            <div className={styles.ownerRow}>
              {rental.owner?.profilePicture ? (
                <img
                  src={`${IMAGE_BASE_URL}${rental.owner.profilePicture}`}
                  alt={rental.owner?.username}
                  className={styles.ownerAvatar}
                />
              ) : (
                <div className={styles.ownerAvatar} style={{ background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <User size={24} color="#64748b" />
                </div>
              )}
              <div className={styles.ownerInfo}>
                <span className={styles.ownerName}>{rental.owner?.username}</span>
                <div
                  className={styles.ownerMeta}
                  onClick={toggleReviews}
                  style={{ cursor: 'pointer' }}
                >
                  <Star size={12} fill="currentColor" className={styles.starIcon} />
                  <span style={{ fontWeight: '600', textDecoration: 'underline' }}>{rental.owner?.avgOwnerRating?.toFixed(1) || '0.0'} ({rental.owner?.reviewCount || 0} reviews)</span>
                  <ChevronDown size={12} style={{ transform: showReviews ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s' }} />
                </div>
                <div className={styles.ownerMeta}>
                  <Clock size={12} />
                  <span>Member since {formatMemberSince(rental.owner?.createdAt)}</span>
                </div>
              </div>
            </div>

            {showReviews && (
              <div className={styles.reviewsDropdown}>
                {loadingReviews ? (
                  <p className={styles.loadingText}>Loading reviews...</p>
                ) : ownerReviews.length === 0 ? (
                  <p className={styles.noReviewsText}>No reviews for this owner yet.</p>
                ) : (
                  <div className={styles.reviewsList}>
                    {ownerReviews.map((rev, idx) => (
                      <div key={idx} className={styles.reviewItem}>
                        <div className={styles.reviewHeader}>
                          <span className={styles.reviewerName}>{rev.renterName}</span>
                          <div className={styles.reviewRating}>
                            <Star size={10} fill="currentColor" />
                            <span>{rev.ownerRating}</span>
                          </div>
                        </div>
                        <p className={styles.reviewText}>{rev.ownerReview || "No comment provided."}</p>
                        <div className={styles.reviewDate}>{new Date(rev.date).toLocaleDateString()}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className={styles.actionButtons}>
          <Link href="/my-rentals" className={styles.rentalsBtn}>
            Go to My Rentals
          </Link>
          <Link href="/home" className={styles.homeBtn}>
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

