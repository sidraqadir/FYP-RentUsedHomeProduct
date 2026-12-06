'use client';
import { useState, useEffect } from 'react';
import { ArrowLeft, Star, CheckCircle2, XCircle, Loader2, ChevronDown, ChevronUp, Calendar, CreditCard } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './Requests.module.css';
import { api, getImageUrl } from '@/lib/api';

export default function RequestsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('Requests');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [expandedRentalId, setExpandedRentalId] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      router.push('/login');
      return;
    }
    const u = JSON.parse(storedUser);
    setUser(u);
    fetchRequests(u.userId || u.id);
  }, []);

  const fetchRequests = async (userId) => {
    setLoading(true);
    try {
      const data = await api.get(`/Rental/byowner/${userId}`);
      setRequests(data);
    } catch (err) {
      console.error('Failed to fetch requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (rentalId, status) => {
    try {
      await api.put(`/Rental/status/${rentalId}?status=${status}`, {});
      fetchRequests(user.userId || user.id);
    } catch (err) {
      alert(err.message || 'Failed to update status');
    }
  };

  const filteredItems = requests.filter(req => {
    if (activeTab === 'Requests') return req.status === 'Pending' || req.status === 'Approved' || req.status === 'Active' || req.status === 'ReturnRequested';
    return req.status === 'Completed' || req.status === 'Returned' || req.status === 'Cancelled';
  });

  return (
    <div className={styles.container}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={() => router.back()}>
          <ArrowLeft size={24} />
        </button>
        <h1 className={styles.title}>Owner Dashboard</h1>
      </div>

      <div className={styles.tabsContainer}>
        <Link href="/my-listings" className={styles.tab}>
          My Listings
        </Link>
        <button
          className={`${styles.tab} ${activeTab === 'Requests' ? styles.active : ''}`}
          onClick={() => setActiveTab('Requests')}
        >
          Active Orders
          {requests.filter(r => r.status === 'Pending').length > 0 && (
            <div className={styles.notificationBadge}>{requests.filter(r => r.status === 'Pending').length}</div>
          )}
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'History' ? styles.active : ''}`}
          onClick={() => setActiveTab('History')}
        >
          History
        </button>
      </div>

      <div className={styles.listContainer}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
            <Loader2 className={styles.spinner} />
          </div>
        ) : filteredItems.length === 0 ? (
          <p style={{ textAlign: 'center', marginTop: '2rem', color: 'var(--text-muted)' }}>No requests found.</p>
        ) : filteredItems.map(req => (
          <div key={req.rentalId} className={styles.requestCardHorizontal}>
            <div className={styles.imageWrapperSquare}>
              <img
                src={getImageUrl(req.product) || 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500&q=80'}
                alt={req.product?.title}
              />
            </div>

            <div className={styles.mainContent}>
              <div className={styles.cardHeader}>
                <h2 className={styles.itemTitle}>{req.product?.title}</h2>
                <div className={`${styles.badge} ${req.status === 'Pending' ? styles.pending : req.status === 'ReturnRequested' ? styles.returnRequested : styles.approved}`}>
                  {req.status === 'ReturnRequested' ? 'Return Requested' : req.status}
                </div>
              </div>



              <div className={styles.renterSection}>
                <div className={styles.renterBrief}>
                  <div className={styles.avatarPlaceholder}>{req.renter?.username?.[0]}</div>
                  <div className={styles.renterNameCol}>
                    <span className={styles.requesterName}>
                      Requested By: {req.renter?.username}
                    </span>
                    <div className={styles.renterRatingSummary}>
                      <span>{req.renter?.username}</span>
                    </div>
                  </div>
                </div>

                <div className={styles.bookingDetails}>
                  <div className={styles.bookingRow}>
                    <Calendar size={14} />
                    <span>{new Date(req.startDate).toLocaleDateString()} - {new Date(req.endDate).toLocaleDateString()}</span>
                    <span className={styles.totalPrice}>Total: Rs. {req.totalAmount?.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {req.status === 'Pending' && activeTab === 'Requests' && (
                <div className={styles.horizontalActions}>
                  <button className={styles.approveFullBtn} onClick={() => handleUpdateStatus(req.rentalId, 'Approved')} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    <Star size={18} /> Approve
                  </button>
                  <button className={styles.declineFullBtn} onClick={() => handleUpdateStatus(req.rentalId, 'Rejected')} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    <XCircle size={18} /> Reject
                  </button>
                </div>
              )}

              {req.status === 'ReturnRequested' && activeTab === 'Requests' && (
                <div className={styles.horizontalActions}>
                  <Link href={`/owner-confirm-return/${req.rentalId}`} className={styles.approveFullBtn} style={{ background: '#10b981', textDecoration: 'none', textAlign: 'center' }}>
                    Confirm Return & Rate
                  </Link>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
