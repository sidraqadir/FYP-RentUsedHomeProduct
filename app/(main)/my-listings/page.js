'use client';
import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  MessageSquare,
  Star,
  Edit,
  CheckCircle2,
  Package,
  Loader2,
  ChevronDown,
  ChevronUp,
  Calendar
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './MyListings.module.css';
import { api, getImageUrl } from '@/lib/api';
import StarRating from '../../components/UI/StarRating';
import ApproveRatingModal from '../../components/UI/ApproveRatingModal';

export default function MyListingsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('listings');
  const [listings, setListings] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [selectedRental, setSelectedRental] = useState(null);
  const [showRatingModal, setShowRatingModal] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      router.push('/login');
      return;
    }
    const u = JSON.parse(storedUser);
    setUser(u);
    fetchData(u.userId || u.id);
  }, []);

  const fetchData = async (userId) => {
    setLoading(true);
    try {
      const response = await api.get(`/products/byuser/${userId}`);
      const listingsData = Array.isArray(response) ? response : (response?.products || []);
      setListings(listingsData);

      const requestsData = await api.get(`/Rental/byowner/${userId}`).catch(() => []);
      setRequests(requestsData);

    } catch (err) {
      console.error('Fetch Error Details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (rentalId, status) => {
    try {
      const currentUserId = user?.id || user?.userId;
      await api.put(`/Rental/status/${rentalId}?status=${status}`, {});
      fetchData(currentUserId);
    } catch (err) {
      console.error('Failed to update status:', err);
      alert('Error updating status');
    }
  };

  const renderListings = () => (
    <div className={styles.listContainer}>
      {listings.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', background: '#f9fafb', borderRadius: '12px' }}>
          <Package size={48} color="#d1d5db" style={{ marginBottom: '16px' }} />
          <h3 style={{ color: '#374151', marginBottom: '8px' }}>No Listings Found</h3>
          <p style={{ color: '#6b7280' }}>You haven't listed any products yet.</p>
        </div>
      ) : listings.map(item => (
        <div key={item.productId} className={styles.listingCard}>
          <div className={styles.imageWrapper}>
            <img src={getImageUrl(item)} alt={item.title} />
          </div>
          <div className={styles.info}>
            <div className={styles.headerRow}>
              <h3 className={styles.itemTitle}>{item.title}</h3>
              <span className={`${styles.statusBadge} ${item.status === 'Available' ? styles.active : styles.rented}`}>
                {item.status}
              </span>
            </div>
            <div className={styles.price}>Rs. {item.pricePerDay}/day</div>
            <div className={styles.metaRow}>
              <div className={styles.metaItem}>
                <StarRating rating={item.avgRating ?? item.AvgRating ?? item.averageRating ?? item.AverageRating} size={14} />
              </div>
            </div>
            <Link href={`/edit-product/${item.productId}`} className={styles.editLink}>
              <Edit size={16} /> Edit Listing
            </Link>
          </div>
        </div>
      ))}
    </div>
  );

  const renderRequests = () => {
    const activeRequests = requests.filter(r =>
      r.status === 'Pending' ||
      r.status === 'Approved' ||
      r.status === 'Active' ||
      r.status === 'ReturnRequested'
    );

    return (
      <div className={styles.listContainer}>
        {activeRequests.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', background: '#f9fafb', borderRadius: '12px' }}>
            <MessageSquare size={48} color="#d1d5db" style={{ marginBottom: '16px' }} />
            <p style={{ color: '#6b7280' }}>No active requests.</p>
          </div>
        ) : activeRequests.map(req => {
          const productData = req.product || {};
          const renterData = req.renter || {};

          return (
            <div key={req.rentalId} className={styles.listingCard}>
              <div className={styles.imageWrapper}>
                <img src={getImageUrl(productData)} alt={productData.title} />
              </div>

              <div className={styles.info}>
                <div className={styles.headerRow}>
                  <h3 className={styles.itemTitle}>{productData.title}</h3>

                  <span
                    className={`${styles.statusBadge} ${req.status === 'Pending'
                      ? styles.rented
                      : styles.active
                      }`}
                  >
                    {req.status === 'ReturnRequested'
                      ? 'Return Requested'
                      : req.status}
                  </span>
                </div>

                <div
                  className={styles.requesterSection}
                  style={{
                    marginBottom: '10px',
                    marginTop: '5px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: '#f8fafc',
                    padding: '10px',
                    borderRadius: '10px',
                    cursor: 'pointer'
                  }}
                  onClick={() =>
                    setSelectedRental(
                      selectedRental?.rentalId === req.rentalId ? null : req
                    )
                  }
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    <img
                      src={
                        renterData?.profilePicture
                          ? getImageUrl(renterData.profilePicture)
                          : 'https://ui-avatars.com/api/?name=' +
                          renterData.username
                      }
                      alt={renterData.username}
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        objectFit: 'cover'
                      }}
                    />

                    <div>
                      <div
                        style={{
                          fontSize: '12px',
                          fontWeight: '700'
                        }}
                      >
                        Requested By: {renterData.username}
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '11px',
                          color: '#f59e0b'
                        }}
                      >
                        <Star size={12} fill="currentColor" />
                        {renterData?.avgRating?.toFixed(1) || '0.0'}

                        <span style={{ color: '#64748b' }}>
                          ({renterData?.reviews?.length || 0} reviews)
                        </span>
                      </div>
                    </div>
                  </div>

                  {selectedRental?.rentalId === req.rentalId ? (
                    <ChevronUp size={18} />
                  ) : (
                    <ChevronDown size={18} />
                  )}
                </div>

                {selectedRental?.rentalId === req.rentalId && (
                  <div
                    style={{
                      background: '#f0f9ff',
                      border: '1px solid #bae6fd',
                      padding: '12px',
                      borderRadius: '10px',
                      marginBottom: '12px'
                    }}
                  >
                    <h4
                      style={{
                        fontSize: '12px',
                        fontWeight: '700',
                        marginBottom: '10px'
                      }}
                    >
                      User Reviews
                    </h4>

                    {renterData?.reviews?.length > 0 ? (
                      renterData.reviews.map((review, index) => (
                        <div
                          key={index}
                          style={{
                            marginBottom: '10px',
                            paddingBottom: '10px',
                            borderBottom:
                              index !== renterData.reviews.length - 1
                                ? '1px solid #dbeafe'
                                : 'none'
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              marginBottom: '4px'
                            }}
                          >
                            <span
                              style={{
                                fontSize: '11px',
                                fontWeight: '700'
                              }}
                            >
                              {review.ownerName || 'User'}
                            </span>

                            <span
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '3px',
                                color: '#f59e0b',
                                fontSize: '11px'
                              }}
                            >
                              <Star size={10} fill="currentColor" />
                              {review.rating}
                            </span>
                          </div>

                          <p
                            style={{
                              fontSize: '11px',
                              color: '#475569'
                            }}
                          >
                            {review.review || 'No review comment'}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p
                        style={{
                          fontSize: '11px',
                          color: '#94a3b8'
                        }}
                      >
                        No reviews available
                      </p>
                    )}
                  </div>
                )}

                <div
                  className={styles.metaRow}
                  style={{ marginBottom: '15px' }}
                >
                  <div className={styles.metaItem}>
                    <Calendar size={14} />
                    {new Date(req.startDate).toLocaleDateString()} -{' '}
                    {new Date(req.endDate).toLocaleDateString()}
                  </div>

                  <div
                    className={styles.metaItem}
                    style={{
                      color: 'var(--primary)',
                      fontWeight: '700'
                    }}
                  >
                    Total: Rs. {req.totalAmount}
                  </div>
                </div>

                {req.status === 'Pending' && (
  <div
    className={styles.actionButtons}
    style={{ display: 'flex', gap: '10px' }}
  >
    {/* Approve Button */}
    <button
      onClick={() =>
        handleUpdateStatus(req.rentalId, 'Approved')
      }
      className={styles.approveBtn}
      style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
        background: 'var(--primary)',
        color: 'white',
        padding: '10px',
        borderRadius: '10px',
        border: 'none',
        cursor: 'pointer',
        fontSize: '12px',
        fontWeight: '700'
      }}
    >
      <CheckCircle2 size={16} />
      Approve
    </button>

    {/* Decline Button */}
    <button
      onClick={() =>
        handleUpdateStatus(req.rentalId, 'Rejected')
      }
      style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
        background: '#ef4444',
        color: 'white',
        padding: '10px',
        borderRadius: '10px',
        border: 'none',
        cursor: 'pointer',
        fontSize: '12px',
        fontWeight: '700'
      }}
    >
      Decline
    </button>
  </div>
)}

                {req.status === 'ReturnRequested' && (
                  <Link
                    href={`/owner-confirm-return/${req.rentalId}`}
                    className={styles.approveBtn}
                    style={{
                      width: '100%',
                      marginTop: '10px',
                      background: '#10b981',
                      color: 'white',
                      padding: '10px',
                      borderRadius: '10px',
                      border: 'none',
                      cursor: 'pointer',
                      fontWeight: '700',
                      textDecoration: 'none',
                      textAlign: 'center',
                      display: 'block'
                    }}
                  >
                    Confirm Return & Rate
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };
  const renderHistory = () => {
    const historyData = requests.filter(r => r.status === 'Completed' || r.status === 'Returned' || r.status === 'Rejected');
    return (
      <div className={styles.listContainer}>
        {historyData.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', background: '#f9fafb', borderRadius: '12px' }}>
            <Package size={48} color="#d1d5db" style={{ marginBottom: '16px' }} />
            <p style={{ color: '#6b7280' }}>No history records found.</p>
          </div>
        ) : historyData.map(item => (
          <div key={item.rentalId} className={styles.listingCard} style={{ opacity: 0.8 }}>
            <div className={styles.imageWrapper}>
              <img src={getImageUrl(item.product)} alt={item.product?.title} />
            </div>
            <div className={styles.info}>
              <div className={styles.headerRow}>
                <h3 className={styles.itemTitle}>{item.product?.title}</h3>
                <span className={styles.statusBadge} style={{ background: '#e2e8f0', color: '#64748b' }}>{item.status}</span>
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px' }}>Rented by {item.renter?.username}</p>
              <div className={styles.price}>Total Earned: Rs. {item.totalAmount}</div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className={styles.container}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={() => router.back()}><ArrowLeft size={24} /></button>
        <h1 className={styles.title}>My Dashboard</h1>
      </div>
      <div className={styles.tabsContainer}>
        <button className={`${styles.tab} ${activeTab === 'listings' ? styles.active : ''}`} onClick={() => setActiveTab('listings')}>My Listings</button>
        <button className={`${styles.tab} ${activeTab === 'requests' ? styles.active : ''}`} onClick={() => setActiveTab('requests')} style={{ position: 'relative' }}>
          Requests
          {requests.some(r => r.status === 'Pending' || r.status === 'ReturnRequested') && (
            <span style={{ position: 'absolute', top: '10px', right: '15px', width: '8px', height: '8px', background: '#ef4444', borderRadius: '50%', border: '2px solid white' }}></span>
          )}
        </button>
        <button className={`${styles.tab} ${activeTab === 'history' ? styles.active : ''}`} onClick={() => setActiveTab('history')}>History</button>
      </div>
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}><Loader2 className={styles.spinner} /></div>
      ) : (
        <>
          {activeTab === 'listings' && renderListings()}
          {activeTab === 'requests' && renderRequests()}
          {activeTab === 'history' && renderHistory()}
        </>
      )}
      {showRatingModal && (
        <ApproveRatingModal
          rental={selectedRental}
          onClose={() => setShowRatingModal(false)}
          onSuccess={() => fetchData(user.userId || user.id)}
        />
      )}
    </div>
  );
}
