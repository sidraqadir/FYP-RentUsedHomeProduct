'use client';
import { useState, useEffect } from 'react';
import { Check, Loader2, Star, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './ReturnConfirm.module.css';
import { api } from '@/lib/api';

export default function ReturnConfirmPage({ params }) {
  const router = useRouter();
  const [status, setStatus] = useState('ReturnRequested');
  const [loading, setLoading] = useState(true);
  const [rentalId, setRentalId] = useState(null);

  useEffect(() => {
    const init = async () => {
      const p = await params;
      setRentalId(p.id);
      checkStatus(p.id);
    };
    init();

    // Poll every 5 seconds to check if owner approved
    const interval = setInterval(() => {
      if (rentalId) checkStatus(rentalId);
    }, 5000);

    return () => clearInterval(interval);
  }, [rentalId]);

  const checkStatus = async (id) => {
    try {
      const data = await api.get(`/Rental/${id}`);
      setStatus(data.status);
    } catch (err) {
      console.error('Failed to check status:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.overlay}>
        <Loader2 className={styles.spinner} />
      </div>
    );
  }

  const isApproved = status === 'Completed' || status === 'Returned';

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={`${styles.iconWrapper} ${isApproved ? styles.successIcon : styles.waitingIcon}`}>
          {isApproved ? <Check size={40} strokeWidth={3} /> : <Loader2 className={styles.spinner} size={40} />}
        </div>
        
        <h1 className={styles.title}>
          {isApproved ? 'Return Approved!' : 'Return Requested'}
        </h1>
        <p className={styles.subtitle}>
          {isApproved 
            ? 'The owner has verified the product and confirmed the return.' 
            : 'Waiting for owner\'s confirmation...'}
        </p>
        
        <div className={styles.infoBox}>
          {isApproved ? (
            <p>Your rental is now complete. Please take a moment to rate your experience with the product and the owner.</p>
          ) : (
            <>
              <p>The owner needs to verify the product's condition before the rental is marked as complete.</p>
              <p><strong>Note:</strong> You will be able to rate your experience once the owner approves the return.</p>
            </>
          )}
        </div>
        
        {isApproved ? (
          <Link href={`/rate-rental/${rentalId}`} className={styles.rateBtn}>
            Rate Your Experience <Star size={18} fill="white" style={{marginLeft: '8px'}} />
          </Link>
        ) : (
          <Link href="/my-rentals" className={styles.btn}>
            Back to My Rentals
          </Link>
        )}
      </div>
    </div>
  );
}

