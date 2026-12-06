'use client';
import { useState, useEffect } from 'react';
import { ArrowLeft, Star, Upload, Loader2, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import styles from './RateRental.module.css';
import { api } from '@/lib/api';

export default function RateRentalPage({ params }) {
  const router = useRouter();
  const [ownerRating, setOwnerRating] = useState(0);
  const [productRating, setProductRating] = useState(0);
  const [productReview, setProductReview] = useState('');
  const [ownerReview, setOwnerReview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [rental, setRental] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    const fetchRental = async () => {
      try {
        const p = await params;
        const data = await api.get(`/Rental/${p.id}`);
        setRental(data);
      } catch (err) {
        console.error('Failed to fetch rental:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRental();
  }, [params]);

  const handleSubmit = async () => {
    if (ownerRating === 0 || productRating === 0) {
      alert('Please provide both ratings.');
      return;
    }

    setSubmitting(true);
    try {
      // Submit ratings
      await api.put(`/Rental/rate-product/${rental.rentalId}`, {
        ownerRating,
        ownerReview,
        productRating,
        productReview
      });

      setIsSuccess(true);
    } catch (err) {
      alert(err.message || 'Failed to submit rating');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className={styles.container}><p>Loading...</p></div>;

  if (isSuccess) {
    return (
      <div className={styles.successContainer}>
        <div className={styles.successContent}>
          <div style={{ backgroundColor: '#22c55e', borderRadius: '50%', padding: '20px', marginBottom: '30px', boxShadow: '0 10px 25px rgba(34, 197, 94, 0.25)' }}>
            <CheckCircle color="white" size={80} />
          </div>
          <h1 className={styles.successTitle}>Feedback Submitted</h1>
          <p className={styles.successSubtitle}>Thank you! Both owner and renter have completed the feedback process. This rental is now fully finalized.</p>
          <button className={styles.homeBtn} onClick={() => router.push('/my-rentals')}>
            View History
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={() => router.back()}>
          <ArrowLeft size={24} />
        </button>
        <div className={styles.headerText}>
          <h1 className={styles.title}>Rate Your Experience</h1>
          <span className={styles.subtitle}>Share your feedback about this rental</span>
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Rate Your Experience</h2>
          
          <div className={styles.ratingSection}>
            <span className={styles.ratingLabel}>Experience with Owner</span>
            <div className={styles.starsRow}>
              {[1, 2, 3, 4, 5].map(star => (
                <button key={`owner-${star}`} onClick={() => setOwnerRating(star)} className={styles.starButton}>
                  <Star 
                    size={40} 
                    className={`${styles.starBtn} ${star <= ownerRating ? styles.active : ''}`} 
                    fill={star <= ownerRating ? "currentColor" : "none"}
                  />
                </button>
              ))}
            </div>
            <textarea 
              placeholder="How was your interaction with the owner?" 
              className={styles.textarea}
              value={ownerReview}
              onChange={(e) => setOwnerReview(e.target.value)}
            ></textarea>
          </div>

          <div style={{ height: '1px', background: '#f1f5f9', margin: '25px 0' }}></div>

          <div className={styles.ratingSection}>
            <span className={styles.ratingLabel}>Product Quality & Performance</span>
            <div className={styles.starsRow}>
              {[1, 2, 3, 4, 5].map(star => (
                <button key={`product-${star}`} onClick={() => setProductRating(star)} className={styles.starButton}>
                  <Star 
                    size={40} 
                    className={`${styles.starBtn} ${star <= productRating ? styles.active : ''}`} 
                    fill={star <= productRating ? "currentColor" : "none"}
                  />
                </button>
              ))}
            </div>
            <textarea 
              placeholder="Was the product in good condition? Did it perform as expected?" 
              className={styles.textarea}
              value={productReview}
              onChange={(e) => setProductReview(e.target.value)}
            ></textarea>
          </div>
        </div>

        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Documentation</h2>
          
          <div className={styles.uploadSection}>
            <span className={styles.ratingLabel}>Upload Photos (Optional)</span>
            <div className={styles.uploadBox}>
              <Upload size={24} className={styles.uploadIcon} />
              <span style={{ fontSize: '12px', fontWeight: '500' }}>Add</span>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.bottomAction}>
        <button className={styles.submitBtn} onClick={handleSubmit} disabled={submitting}>
          {submitting ? <Loader2 className={styles.spinner} /> : 'Submit Feedback'}
        </button>
      </div>

    </div>
  );
}
