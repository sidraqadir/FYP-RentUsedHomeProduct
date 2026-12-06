'use client';
import { useState } from 'react';
import { Star, X, CheckCircle2, MessageSquare, Loader2 } from 'lucide-react';
import styles from './ApproveRatingModal.module.css';
import { api } from '@/lib/api';

export default function ApproveRatingModal({ rental, onClose, onSuccess }) {
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState('');
  const [loading, setLoading] = useState(false);

  if (!rental) return null;

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await api.put(`/Rental/approve-with-rating/${rental.rentalId}`, {
        renterRating: rating,
        renterReview: review,
        conditionRating: rating,
        conditionReview: review || 'Initial condition verified at handover'
      });
      onSuccess();
      onClose();
    } catch (err) {
      console.error('Failed to approve rental:', err);
      alert('Failed to approve rental. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <button className={styles.closeBtn} onClick={onClose}>
          <X size={20} />
        </button>

        <h2 className={styles.title}>Rate Renter & Approve</h2>
        <p className={styles.message}>
          Give <strong>{rental.renter?.username}</strong> a rating based on their profile and your interaction before approving their request for <strong>{rental.product?.title}</strong>.
        </p>

        <div className={styles.ratingSection}>
          <div className={styles.stars}>
            {[1, 2, 3, 4, 5].map(s => (
              <Star 
                key={s} 
                size={32} 
                color="#f59e0b" 
                fill={s <= rating ? "#f59e0b" : "none"}
                onClick={() => setRating(s)}
                style={{ cursor: 'pointer' }}
              />
            ))}
          </div>
        </div>

        <div className={styles.inputGroup}>
          <label className={styles.label}>Your Review (Optional)</label>
          <textarea 
            className={styles.textarea}
            placeholder="Write a brief review about this renter..."
            value={review}
            onChange={(e) => setReview(e.target.value)}
          />
        </div>

        <div className={styles.actions}>
          <button 
            className={styles.approveBtn}
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? <Loader2 className={styles.spinner} /> : 'Submit Rating & Approve'}
          </button>
        </div>
      </div>
    </div>
  );
}
