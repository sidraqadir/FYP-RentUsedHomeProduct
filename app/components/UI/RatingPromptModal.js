'use client';
import { useState, useEffect } from 'react';
import { Star, X, CheckCircle2, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import styles from './RatingPromptModal.module.css';

export default function RatingPromptModal({ rental, onClose }) {
  if (!rental) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <button className={styles.closeBtn} onClick={onClose}>
          <X size={20} />
        </button>

        <div className={styles.iconWrapper}>
          <CheckCircle2 size={48} color="#10b981" />
        </div>

        <h2 className={styles.title}>Return Approved!</h2>
        <p className={styles.message}>
          Good news! <strong>{rental.owner?.username}</strong> has approved your return for 
          <strong> {rental.product?.title}</strong>.
        </p>

        <div className={styles.feedbackSection}>
          <p className={styles.promptText}>How was your experience renting this item?</p>
          <div className={styles.stars}>
            {[1, 2, 3, 4, 5].map(s => (
              <Star key={s} size={24} color="#f59e0b" fill="none" />
            ))}
          </div>
        </div>

        <div className={styles.actions}>
          <Link 
            href={`/rate-rental/${rental.rentalId}`} 
            className={styles.rateBtn}
            onClick={onClose}
          >
            Give Feedback & Rating
          </Link>
          <button className={styles.laterBtn} onClick={onClose}>
            Maybe Later
          </button>
        </div>
      </div>
    </div>
  );
}
