'use client';
import { useState, useEffect } from 'react';
import { ArrowLeft, Star, Loader2, CheckCircle2, Camera } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './OwnerConfirm.module.css';
import { api } from '@/lib/api';

export default function OwnerConfirmReturnPage({ params }) {
  const router = useRouter();
  const [rental, setRental] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [rentalId, setRentalId] = useState(null);
  const [renterRating, setRenterRating] = useState(0);
  const [renterReview, setRenterReview] = useState('');
  const [conditionReview, setConditionReview] = useState('');
  const [currentCondition, setCurrentCondition] = useState(5);
  const [damagePhotos, setDamagePhotos] = useState([]);

  useEffect(() => {
    const getParams = async () => {
      const p = await params;
      setRentalId(p.id);
      fetchRentalData(p.id);
    };
    getParams();
  }, [params]);

  const fetchRentalData = async (id) => {
    setLoading(true);
    try {
      const data = await api.get(`/Rental/${id}`);
      setRental(data);
    } catch (err) {
      console.error('Failed to fetch rental data:', err);
    } finally {
      setLoading(false);
    }
  };
  const handlePhotoUpload = (e) => {
  const files = Array.from(e.target.files);

  if (files.length === 0) return;

  const imagePreviews = files.map(file => ({
    file,
    preview: URL.createObjectURL(file)
  }));

  setDamagePhotos(prev => [...prev, ...imagePreviews]);
};

  const handleConfirmReturn = async () => {
    if (renterRating === 0) {
      alert('Please rate the renter before confirming return.');
      return;
    }
    setConfirming(true);
    try {
      await api.put(`/Rental/confirm-return/${rentalId}`, {
        renterRating,
        renterReview,
        conditionRating: currentCondition,
        conditionReview: conditionReview || renterReview
      });
      setIsSuccess(true);
    } catch (err) {
      alert(err.message || 'Failed to confirm return');
    } finally {
      setConfirming(false);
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

  if (isSuccess) {
    return (
      <div className={styles.successContainer}>
        <div className={styles.successContent}>
          <div className={styles.successIconWrapper}>
            <CheckCircle2 size={100} color="#10b981" />
          </div>
          <h1 className={styles.successTitle}>Return Confirmed</h1>
          <p className={styles.successSubtitle}>Return confirmed and audited with Third-Party baseline comparison.</p>
          <div style={{ display: 'flex', gap: '10px', marginTop: '16px', justifyContent: 'center' }}>
            <button className={styles.homeBtn} onClick={() => router.push('/inspector-portal')}>
              View in Inspector Hub
            </button>
            <button className={styles.homeBtn} style={{ background: '#f1f5f9', color: '#334155' }} onClick={() => router.push('/home')}>
              Go to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!rental) {
    return (
      <div className={styles.container}>
        <div style={{ textAlign: 'center', marginTop: '5rem' }}>Rental request not found</div>
      </div>
    );
  }

  console.log('OwnerConfirmReturn Page - NEW UI V2');

  return (
    <div className={styles.container}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={() => router.back()}>
          <ArrowLeft size={24} />
        </button>
        <div className={styles.headerText}>
          <h1 className={styles.title}>Confirm Return Request</h1>
          <span className={styles.subtitle}>Review and confirm the return</span>
        </div>
      </div>


      <div className={styles.content}>
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Rate Renter's Behavior</h2>
          <p className={styles.cardSubtitle}>How was your experience with this customer?</p>
          <div className={styles.starsRow} style={{ justifyContent: 'center', margin: '20px 0' }}>
            {[1, 2, 3, 4, 5].map(star => (
              <Star 
                key={star} 
                size={40} 
                className={`${styles.starBtn} ${star <= renterRating ? styles.active : ''}`}
                fill={star <= renterRating ? "currentColor" : "none"} 
                onClick={() => setRenterRating(star)} 
                style={{ cursor: 'pointer' }} 
              />
            ))}
          </div>
          <textarea 
            placeholder="Write a review for the customer..." 
            className={styles.textarea}
            value={renterReview}
            onChange={(e) => setRenterReview(e.target.value)}
            style={{ minHeight: '100px' }}
          ></textarea>
        </div>

        <div className={styles.card}>
          <div className={styles.conditionHeader}>
            <h2 className={styles.cardTitle}>Final Product Condition</h2>
            <span className={styles.conditionScoreMain}>{currentCondition}/5</span>
          </div>
          <p className={styles.cardSubtitle}>In what condition was the product returned?</p>

          <div className={styles.starsRow} style={{ justifyContent: 'center', margin: '20px 0' }}>
            {[1, 2, 3, 4, 5].map(star => (
             <Star 
  key={star} 
  size={40} 
  className={`${styles.starBtn} ${star <= currentCondition ? styles.active : ''}`}
  fill={star <= currentCondition ? "currentColor" : "none"} 
  onClick={() => setCurrentCondition(star)} 
  style={{ cursor: 'pointer' }} 
/>
            ))}
          </div>

         <div className={styles.conditionGrid}>
  <div className={styles.conditionBox}>
    <span className={styles.boxLabel}>Initial Condition:</span>

    <div className={styles.boxValue}>
      {rental.product?.condition || rental.product?.conditionRating || 'N/A'}/10
    </div>
  </div>

  <div className={`${styles.conditionBox} ${styles.highlight}`}>
    <span className={styles.boxLabel}>Final Condition:</span>

    <div className={styles.boxValue}>
      {currentCondition}/10
    </div>
  </div>
</div>

          <div className={styles.photoSection} style={{ marginTop: '20px' }}>
            <span className={styles.photoLabel}>Product Condition Feedback</span>
            <textarea 
              placeholder="How is the product's condition? Any new damages?" 
              className={styles.textarea}
              value={conditionReview}
              onChange={(e) => setConditionReview(e.target.value)}
              style={{ minHeight: '80px', marginTop: '10px' }}
            ></textarea>
          </div>

          <div className={styles.photoSection} style={{ marginTop: '20px' }}>
  <span className={styles.photoLabel}>
    Damage Documentation (Optional)
  </span>

  <label
    className={styles.uploadBox}
    style={{
      height: '100px',
      width: '100%',
      background: '#f8fafc',
      border: '2px dashed #e2e8f0',
      borderRadius: '16px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      cursor: 'pointer'
    }}
  >
    <Camera size={28} color="#94a3b8" />

    <span
      style={{
        fontSize: '12px',
        fontWeight: '600',
        color: '#64748b'
      }}
    >
      Add Photos
    </span>

    <input
      type="file"
      accept="image/*"
      multiple
      hidden
      onChange={handlePhotoUpload}
    />
  </label>

  {damagePhotos.length > 0 && (
    <div className={styles.previewGrid}>
      {damagePhotos.map((photo, index) => (
        <div key={index} className={styles.previewItem}>
          <img
            src={photo.preview}
            alt="Damage"
            className={styles.previewImage}
          />
        </div>
      ))}
    </div>
  )}
</div>
        </div>
      </div>

      <div className={styles.bottomAction}>
        <button className={styles.confirmBtn} onClick={handleConfirmReturn} disabled={confirming} style={{ background: '#10b981', color: 'white', width: '100%', padding: '16px', borderRadius: '16px', fontWeight: '800', fontSize: '16px', boxShadow: '0 8px 20px rgba(16, 185, 129, 0.2)' }}>
          {confirming ? 'Confirming...' : 'Finalize Return & Complete Rental'}
        </button>
      </div>
    </div>
  );
}

