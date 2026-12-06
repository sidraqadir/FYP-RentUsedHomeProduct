'use client';
import { useState, useEffect } from 'react';
import { ArrowLeft, Star, Loader2, CheckCircle2, Camera } from 'lucide-react';
import { useRouter } from 'next/navigation';
import styles from './OwnerConfirm.module.css';
import { api } from '@/lib/api';

export default function OwnerApprovePage({ params }) {
  const router = useRouter();
  const [rental, setRental] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [rentalId, setRentalId] = useState(null);
  const [renterRating, setRenterRating] = useState(5);
  const [renterReview, setRenterReview] = useState('');
  const [initialCondition, setInitialCondition] = useState(5);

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
      console.error('Failed to fetch rental:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    setSubmitting(true);
    try {
      await api.put(`/Rental/approve-with-rating/${rentalId}`, {
        renterRating,
        renterReview,
        conditionRating: initialCondition,
        conditionReview: 'Initial condition assessment'
      });
      setIsSuccess(true);
    } catch (err) {
      alert(err.message || 'Failed to approve rental');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className={styles.container} style={{display:'flex', justifyContent:'center', alignItems:'center', height:'100vh'}}><Loader2 className={styles.spinner} /></div>;

  if (isSuccess) {
    return (
      <div className={styles.successContainer}>
        <div className={styles.successContent}>
          <div className={styles.successIconWrapper}>
            <CheckCircle2 size={100} color="#9333ea" />
          </div>
          <h1 className={styles.successTitle}>Request Approved!</h1>
          <p className={styles.successSubtitle}>
            Routed to Third Person (Inspector) for Handover Baseline Inspection before the item leaves custody.
          </p>
          <div style={{ display: 'flex', gap: '10px', marginTop: '16px', justifyContent: 'center' }}>
            <button className={styles.homeBtn} onClick={() => router.push('/inspector-portal')}>
              Open Inspector Hub
            </button>
            <button className={styles.homeBtn} style={{ background: '#f1f5f9', color: '#334155' }} onClick={() => router.push('/my-listings')}>
              Back to Dashboard
            </button>
          </div>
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
          <h1 className={styles.title}>Approve Rental Request</h1>
          <span className={styles.subtitle}>Rate renter and document initial condition</span>
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Rate Renter</h2>
          <p className={styles.cardSubtitle}>Your initial impression of this customer</p>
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
            placeholder="Review comments for the customer..." 
            className={styles.textarea}
            value={renterReview}
            onChange={(e) => setRenterReview(e.target.value)}
            style={{ minHeight: '100px' }}
          ></textarea>
        </div>

        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Initial Product Condition</h2>
          <p className={styles.cardSubtitle}>What is the condition of the product as you hand it over?</p>
          <div className={styles.starsRow} style={{ justifyContent: 'center', margin: '20px 0' }}>
            {[1, 2, 3, 4, 5].map(star => (
              <Star 
                key={star} 
                size={40} 
                className={`${styles.starBtn} ${star <= initialCondition ? styles.active : ''}`}
                fill={star <= initialCondition ? "currentColor" : "none"} 
                onClick={() => setInitialCondition(star)} 
                style={{ cursor: 'pointer', color: '#9333ea' }} 
              />
            ))}
          </div>
          <p style={{ textAlign: 'center', fontSize: '14px', fontWeight: '700', color: '#9333ea' }}>{initialCondition}/5 Stars</p>

          <div className={styles.photoSection} style={{ marginTop: '20px' }}>
            <span className={styles.photoLabel}>Product Condition Photos (Optional)</span>
            <div className={styles.uploadBox} style={{ height: '100px', background: '#fcfaff', border: '2px dashed #e9d5ff', borderRadius: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer' }}>
               <Camera size={28} color="#9333ea" />
               <span style={{ fontSize: '12px', fontWeight: '600', color: '#9333ea' }}>Add Photos</span>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.bottomAction}>
        <button className={styles.confirmBtn} onClick={handleApprove} disabled={submitting}>
          {submitting ? 'Processing...' : 'Approve & Save Initial State'}
        </button>
      </div>
    </div>
  );
}
