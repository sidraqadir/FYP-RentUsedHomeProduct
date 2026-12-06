'use client';
import { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Calendar, 
  User as UserIcon, 
  Star, 
  AlertCircle, 
  Loader2, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  Camera, 
  FileText, 
  ExternalLink 
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import styles from './RentalDetails.module.css';
import { api } from '@/lib/api';

export default function RentalDetailsPage({ params }) {
  const router = useRouter();
  const [rental, setRental] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rentalId, setRentalId] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      const p = await params;
      setRentalId(p.id);
      try {
        const data = await api.get(`/Rental/${p.id}`);
        setRental(data);
      } catch (err) {
        console.error('Failed to fetch rental details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [params]);

  if (loading) {
    return (
      <div className={styles.container}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
          <Loader2 className={styles.spinner} />
        </div>
      </div>
    );
  }

  if (!rental) {
    return (
      <div className={styles.container}>
        <div style={{ textAlign: 'center', marginTop: '5rem' }}>Rental not found</div>
      </div>
    );
  }

  const startDate = new Date(rental.startDate);
  const endDate = new Date(rental.endDate);
  const diffTime = Math.abs(endDate - startDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;

  const handoverInspection = rental.inspections?.find(i => i.stage?.toLowerCase() === 'handover');
  const returnInspection = rental.inspections?.find(i => i.stage?.toLowerCase() === 'return');
  const isDisputed = rental.status === 'Disputed' || rental.disputeStatus === 'Damaged';

  return (
    <div className={styles.container}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={() => router.back()}>
          <ArrowLeft size={24} />
        </button>
        <h1 className={styles.title}>Rental Details #{rental.rentalId}</h1>
      </div>

      <div className={styles.content}>
        {/* Status Indicator Banner */}
        <div style={{
          background: isDisputed ? '#fef2f2' : (rental.status === 'Completed' ? '#f0fdf4' : '#f8fafc'),
          border: `1px solid ${isDisputed ? '#fca5a5' : (rental.status === 'Completed' ? '#86efac' : '#e2e8f0')}`,
          borderRadius: '16px',
          padding: '16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px'
        }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.05rem', color: isDisputed ? '#991b1b' : (rental.status === 'Completed' ? '#166534' : '#1e293b') }}>
              Status: {rental.status}
            </div>
            <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '2px' }}>
              {isDisputed ? '⚠️ Disputed: New damage detected on return.' : (rental.status === 'Completed' ? '✓ Completed: Clean return certified.' : 'In progress.')}
            </div>
          </div>
          <button 
            onClick={() => router.push('/inspector-portal')}
            style={{
              background: '#9333ea',
              color: '#ffffff',
              padding: '8px 14px',
              borderRadius: '8px',
              fontSize: '0.85rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <ShieldCheck size={16} /> Open Inspector Hub
          </button>
        </div>

        {/* 3rd-PARTY VERIFICATION & CERTIFICATE CARD */}
        <div className={styles.card} style={{ border: '2px solid #c084fc', background: '#faf5ff' }}>
          <div className={styles.cardHeader} style={{ color: '#6b21a8' }}>
            <ShieldCheck size={22} color="#9333ea" />
            3rd-Party Neutral Verification & Dispute Audit
          </div>

          <div style={{ fontSize: '0.88rem', color: '#475569', marginBottom: '14px', lineHeight: 1.5 }}>
            To prevent <em>"It was broken before"</em> vs <em>"You broke it"</em> disputes, this rental is audited by an independent Third Person (Inspector) who records photo baselines at handover and return.
          </div>

          <div style={{ background: '#ffffff', borderRadius: '12px', padding: '12px 14px', border: '1px solid #e9d5ff', marginBottom: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
              <span style={{ color: '#64748b' }}>Assigned Verifier:</span>
              <span style={{ fontWeight: 700, color: '#7e22ce' }}>
                {rental.inspector?.username || 'Inspector Tariq (Independent Arbiter)'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginTop: '6px' }}>
              <span style={{ color: '#64748b' }}>Role:</span>
              <span style={{ fontWeight: 600, color: '#334155' }}>Physical Custody & Quality Certifier</span>
            </div>
          </div>

          {/* Phase 1 Handover Baseline Card */}
          <div style={{ background: '#ffffff', borderRadius: '12px', padding: '14px', border: '1px solid #e2e8f0', marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1e293b' }}>
                Phase 1: Pre-Rental Handover Baseline
              </span>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, background: '#dcfce7', color: '#166534', padding: '2px 8px', borderRadius: '9999px' }}>
                {handoverInspection ? '✓ Certified' : 'Initial Record'}
              </span>
            </div>
            <div style={{ fontSize: '0.85rem', color: '#475569' }}>
              <strong>Condition Score:</strong> {rental.initialConditionRating || 5.0} / 5.0 ⭐
            </div>
            <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '4px' }}>
              <strong>Inspector Report:</strong> {rental.initialConditionReview || 'Handover condition documented.'}
            </div>

            {handoverInspection?.photos && handoverInspection.photos.length > 0 && (
              <div style={{ marginTop: '10px' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', marginBottom: '6px' }}>
                  Handover Photographic Baseline (Proof of Initial State):
                </div>
                <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
                  {handoverInspection.photos.map((p, idx) => (
                    <img key={idx} src={p.imageUrl} alt={p.photoLabel} style={{ width: '80px', height: '80px', borderRadius: '8px', objectFit: 'cover', border: '1px solid #cbd5e1' }} />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Phase 2 Return Audit & Dispute Resolution */}
          <div style={{ background: '#ffffff', borderRadius: '12px', padding: '14px', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1e293b' }}>
                Phase 2: Post-Rental Return Audit
              </span>
              <span style={{ 
                fontSize: '0.75rem', 
                fontWeight: 700, 
                background: isDisputed ? '#fee2e2' : '#f1f5f9', 
                color: isDisputed ? '#991b1b' : '#475569', 
                padding: '2px 8px', 
                borderRadius: '9999px' 
              }}>
                {isDisputed ? '⚠️ Damage Detected' : (rental.returnConditionRating ? '✓ Audited' : 'Pending Return')}
              </span>
            </div>

            {isDisputed ? (
              <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', padding: '10px 12px', borderRadius: '8px', marginTop: '6px' }}>
                <div style={{ color: '#991b1b', fontWeight: 700, fontSize: '0.85rem' }}>
                  🚨 Neutral Arbiter Binding Ruling:
                </div>
                <div style={{ fontSize: '0.85rem', color: '#7f1d1d', marginTop: '4px' }}>
                  {rental.damageNotes || 'New damage was observed on return that was absent from baseline photos.'}
                </div>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#991b1b', marginTop: '6px' }}>
                  Damage Liability Deducted: Rs. {rental.damageFee || 50}
                </div>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: '0.85rem', color: '#475569' }}>
                  <strong>Return Condition:</strong> {rental.returnConditionRating ? `${rental.returnConditionRating} / 5.0 ⭐` : 'Awaiting return handover'}
                </div>
                <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '4px' }}>
                  <strong>Return Audit Notes:</strong> {rental.returnConditionReview || 'Will be audited against handover photos upon return.'}
                </div>
              </div>
            )}

            {returnInspection?.photos && returnInspection.photos.length > 0 && (
              <div style={{ marginTop: '10px' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', marginBottom: '6px' }}>
                  Return Photographic Evidence:
                </div>
                <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
                  {returnInspection.photos.map((p, idx) => (
                    <img key={idx} src={p.imageUrl} alt={p.photoLabel} style={{ width: '80px', height: '80px', borderRadius: '8px', objectFit: 'cover', border: '1px solid #cbd5e1' }} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Rental Duration Card */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <Calendar size={18} color="var(--primary)" />
            Rental Duration & Charges
          </div>
          
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Start Date:</span>
            <span className={styles.detailValue}>{startDate.toLocaleDateString()}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>End Date:</span>
            <span className={styles.detailValue}>{endDate.toLocaleDateString()}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Total Days:</span>
            <span className={styles.detailValueHighlight}>{diffDays} days</span>
          </div>
          <div className={`${styles.detailRow} ${styles.separator}`}>
            <span className={styles.detailLabel}>Total Amount:</span>
            <span className={styles.detailValue}>Rs. {rental.totalAmount?.toLocaleString()}</span>
          </div>
        </div>

        {/* Owner Information Card */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <UserIcon size={18} color="var(--primary)" />
            Product Owner (Person B)
          </div>
          
          <div className={styles.ownerRow}>
            <div className={styles.ownerAvatar}>
              <div className={styles.avatarPlaceholder}>{rental.owner?.username?.[0] || 'O'}</div>
            </div>
            <div className={styles.ownerInfo}>
              <span className={styles.ownerName}>{rental.owner?.username}</span>
              <div className={styles.ownerRating}>
                <Star size={14} color="var(--warning)" fill="currentColor" />
                {rental.owner?.avgOwnerRating?.toFixed(1) || '0.0'} <span style={{ fontWeight: 'normal' }}>Owner Rating</span>
              </div>
            </div>
          </div>
        </div>

        {/* Renter Information Card */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <UserIcon size={18} color="var(--primary)" />
            Renter (Person A)
          </div>
          
          <div className={styles.ownerRow}>
            <div className={styles.ownerAvatar} style={{ background: '#ecfdf5', color: '#059669' }}>
              <div className={styles.avatarPlaceholder}>{rental.renter?.username?.[0] || 'R'}</div>
            </div>
            <div className={styles.ownerInfo}>
              <span className={styles.ownerName}>{rental.renter?.username}</span>
              <div className={styles.ownerRating}>
                <Star size={14} color="var(--warning)" fill="currentColor" />
                {rental.renterRating?.toFixed(1) || '5.0'} <span style={{ fontWeight: 'normal' }}>Renter Score</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
