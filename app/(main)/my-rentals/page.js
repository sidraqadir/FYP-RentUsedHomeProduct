'use client';
import { useState, useEffect } from 'react';
import { ArrowLeft, User as UserIcon, Star, ChevronRight, Loader2, Menu, Package, ChevronDown, ChevronUp, Calendar, CreditCard, CheckCircle2, MapPin } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ViewSwitcherModal from '../../components/UI/ViewSwitcherModal';
import RatingPromptModal from '../../components/UI/RatingPromptModal';
import styles from './MyRentals.module.css';
import { api, getImageUrl as buildImageUrl } from '@/lib/api';

export default function MyRentalsPage() {
  const router = useRouter();
  
  const getImageUrl = (product) =>
    buildImageUrl(product) || 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=500&q=80';
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [viewMode, setViewMode] = useState('customer'); // 'customer', 'vendor', 'history'
  const [user, setUser] = useState(null);
  const [unratedRental, setUnratedRental] = useState(null);
  const [expandedRentalId, setExpandedRentalId] = useState(null);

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
      const [renterData, ownerData] = await Promise.all([
        api.get(`/Rental/byrenter/${userId}`).catch(() => []),
        api.get(`/Rental/byowner/${userId}`).catch(() => [])
      ]);

      const asRenter = renterData.map(r => ({ ...r, role: 'customer' }));
      const asOwner = ownerData.map(r => ({ ...r, role: 'vendor' }));

      const allRentals = [...asRenter, ...asOwner];
      setRentals(allRentals);

      const pendingRating = asRenter.find(r => r.status === 'Completed' && !r.productRating);
      if (pendingRating && viewMode === 'customer') {
        setUnratedRental(pendingRating);
      }
    } catch (err) {
      console.error('Failed to fetch rentals:', err);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredRentals = () => {
    if (viewMode === 'history') {
      return rentals.filter(r => r.status === 'Completed' || r.status === 'Returned');
    }
    return rentals.filter(r => r.role === viewMode && r.status !== 'Completed' && r.status !== 'Returned' && r.status !== 'Cancelled');
  };

  const filteredList = getFilteredRentals();

  const getViewTitle = () => {
    switch (viewMode) {
      case 'vendor': return 'Vendor (My Products)';
      case 'customer': return 'Customer (My Rentals)';
      case 'history': return 'Rental History';
      default: return 'My Rentals';
    }
  };

  const getCancellationMinutesLeft = (rental) => {
    if (!rental.createdAt || rental.status !== 'Pending') return 0;
    const expiresAt = new Date(rental.createdAt).getTime() + (30 * 60 * 1000);
    return Math.max(0, Math.ceil((expiresAt - Date.now()) / (60 * 1000)));
  };

  const cancelBookingRequest = async (rental) => {
    const minutesLeft = getCancellationMinutesLeft(rental);
    if (!minutesLeft) {
      alert('The 30-minute cancellation window has expired.');
      return;
    }
    if (!window.confirm(`Cancel this booking request? You have ${minutesLeft} minute${minutesLeft === 1 ? '' : 's'} left to cancel.`)) return;

    try {
      const userId = user?.userId || user?.id;
      await api.put(`/Rental/cancel/${rental.rentalId}?renterId=${encodeURIComponent(userId)}`, {});
      await fetchData(userId);
    } catch (error) {
      alert(error.message || 'Could not cancel the booking request.');
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={() => router.back()}>
          <ArrowLeft size={24} />
        </button>
        <h1 className={styles.title}>{getViewTitle()}</h1>
        <button className={styles.menuBtn} onClick={() => setIsMenuOpen(true)}>
          <Menu size={24} />
        </button>
      </div>

      <div className={styles.listContainer}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
            <Loader2 className={styles.spinner} />
          </div>
        ) : filteredList.length === 0 ? (
          <div className={styles.emptyState}>
            <Package size={48} color="#d1d5db" />
            <p>No rentals found for this view.</p>
          </div>
        ) : filteredList.map(rental => {
          const productData = rental.product || {};
          const person = rental.role === 'customer' ? rental.owner : rental.renter;
          const cancellationMinutesLeft = getCancellationMinutesLeft(rental);

          return (
            <div key={`${rental.role}-${rental.rentalId}`} className={styles.rentalCard}>
              <div className={styles.imageWrapper}>
                <img src={getImageUrl(productData)} alt={productData.title} />
                <div className={`${styles.badge} ${rental.status === 'Completed' || rental.status === 'Returned' ? styles.completed :
                  rental.status === 'Pending' ? styles.pending :
                  rental.status === 'Approved' ? styles.approved : 
                    rental.status === 'Cancelled' || rental.status === 'Rejected' ? styles.rejected : ''
                  }`}>
                  {rental.status === 'ReturnRequested' 
                    ? 'Waiting for owner approval' 
                    : (rental.status === 'Cancelled' || rental.status === 'Rejected' ? 'Rejected' : rental.status)}
                </div>
              </div>

              <div className={styles.content}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                  <Link href={`/product/${productData.productId}`} style={{ textDecoration: 'none' }}>
                    <h2 className={styles.itemTitle}>{productData.title}</h2>
                  </Link>
                  <div style={{ fontWeight: '700', color: 'var(--primary)', fontSize: '14px' }}>Rs. {productData.pricePerDay}/day</div>
                </div>
                
                <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '11px', background: '#f1f5f9', padding: '2px 8px', borderRadius: '4px', color: '#64748b' }}>
                    {productData.categoryName || 'Product'}
                  </span>
                  <span style={{ fontSize: '11px', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <MapPin size={10} /> {productData.location || 'Karachi'}
                  </span>
                  <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                    Condition: {productData.condition}/10
                  </span>
                </div>

                <div 
                  className={styles.ownerRow}
                  onClick={() => setExpandedRentalId(expandedRentalId === rental.rentalId ? null : rental.rentalId)}
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', background: '#f8fafc', padding: '10px', borderRadius: '12px', cursor: 'pointer', border: expandedRentalId === rental.rentalId ? '1px solid var(--primary-light)' : '1px solid transparent' }}
                >
                  <div className={styles.ownerInfo}>
                    <UserIcon size={20} className={styles.ownerIcon} />
                    <div className={styles.ownerText}>
                      <span className={styles.ownerLabel}>
                        {rental.role === 'customer' ? 'Rented from' : 'Rented to'}
                      </span>
                      <span className={styles.ownerName}>{person?.username}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'white', padding: '4px 10px', borderRadius: '20px', border: '1px solid #e2e8f0', fontSize: '12px', fontWeight: '700', color: '#f59e0b' }}>
                      <Star size={14} fill="currentColor" />
                      {person?.AvgRating?.toFixed(1) || person?.avgRating?.toFixed(1) || 'N/A'}
                      <span style={{ color: '#94a3b8', fontSize: '10px', fontWeight: '500', marginLeft: '2px' }}>
                        ({person?.reviews?.length || 0} rev)
                      </span>
                    </div>
                    {expandedRentalId === rental.rentalId ? <ChevronUp size={16} color="var(--primary)" /> : <ChevronDown size={16} color="#94a3b8" />}
                  </div>
                </div>

                {expandedRentalId === rental.rentalId && (
                  <div style={{ marginBottom: '15px', background: '#f0f9ff', borderRadius: '12px', padding: '12px', maxHeight: '180px', overflowY: 'auto', border: '1px solid #bae6fd' }}>
                    <h4 style={{ fontSize: '12px', fontWeight: '700', marginBottom: '8px', color: '#0369a1' }}>Recent Reviews</h4>
                    {person?.reviews?.length > 0 ? person.reviews.map((rev, i) => (
                      <div key={i} style={{ marginBottom: '10px', paddingBottom: '10px', borderBottom: i < person.reviews.length - 1 ? '1px solid #e0f2fe' : 'none' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <span style={{ fontSize: '11px', fontWeight: '700' }}>{rental.role === 'customer' ? rev.renterName : rev.ownerName}</span>
                          <span style={{ fontSize: '11px', color: '#f59e0b', display: 'flex', alignItems: 'center', gap: '2px' }}>
                            <Star size={10} fill="currentColor" /> {rev.rating}
                          </span>
                        </div>
                        <p style={{ fontSize: '11px', color: '#334155', lineHeight: '1.4' }}>{rev.review || 'No comments.'}</p>
                      </div>
                    )) : (
                      <p style={{ fontSize: '11px', color: '#94a3b8', textAlign: 'center' }}>No reviews yet.</p>
                    )}
                  </div>
                )}

                <div className={styles.detailsBlock} style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px', marginBottom: '15px' }}>
                  <div className={styles.detailRow} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ color: '#64748b', fontSize: '13px' }}><Calendar size={13} style={{ display: 'inline', marginRight: '4px' }} /> Start Date:</span>
                    <span style={{ fontWeight: '600', fontSize: '13px' }}>{new Date(rental.startDate).toLocaleDateString()}</span>
                  </div>
                  <div className={styles.detailRow} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ color: '#64748b', fontSize: '13px' }}><Calendar size={13} style={{ display: 'inline', marginRight: '4px' }} /> End Date:</span>
                    <span style={{ fontWeight: '600', fontSize: '13px' }}>{new Date(rental.endDate).toLocaleDateString()}</span>
                  </div>
                  <div className={styles.detailRow} style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #f1f5f9', paddingTop: '8px' }}>
                    <span style={{ color: '#64748b', fontSize: '13px' }}><CreditCard size={13} style={{ display: 'inline', marginRight: '4px' }} /> Total Paid:</span>
                    <span style={{ fontWeight: '800', color: 'var(--primary)', fontSize: '13px' }}>Rs. {rental.totalAmount?.toLocaleString()}</span>
                  </div>
                </div>

                {rental.role === 'customer' && (
                  <div className={styles.actions}>
                    {rental.status === 'Pending' && (
                      cancellationMinutesLeft > 0 ? (
                        <button
                          onClick={() => cancelBookingRequest(rental)}
                          className={styles.returnBtn}
                          style={{ width: '100%', background: '#dc2626', color: 'white', border: 'none', marginBottom: '8px' }}
                        >
                          Cancel Request ({cancellationMinutesLeft} min left)
                        </button>
                      ) : (
                        <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 8px' }}>Cancellation window expired.</p>
                      )
                    )}
                    {rental.status === 'Approved' && (
                      <button 
                        onClick={async () => {
                          try {
                            await api.put(`/Rental/status/${rental.rentalId}?status=ReturnRequested`);
                            router.push(`/return-confirm/${rental.rentalId}`);
                          } catch (err) {
                            alert('Failed to request return');
                          }
                        }} 
                        className={styles.returnBtn}
                        style={{ width: '100%', background: '#f59e0b', color: 'white', border: 'none' }}
                      >
                        Return Product <ChevronRight size={18} />
                      </button>
                    )}
                    {rental.status === 'Active' && (
                      <button 
                        onClick={async () => {
                          try {
                            await api.put(`/Rental/status/${rental.rentalId}?status=ReturnRequested`);
                            router.push(`/return-confirm/${rental.rentalId}`);
                          } catch (err) {
                            alert('Failed to request return');
                          }
                        }} 
                        className={styles.returnBtn}
                      >
                        Return Product <ChevronRight size={18} />
                      </button>
                    )}
                    {rental.status === 'ReturnRequested' && (
                      <Link href={`/return-confirm/${rental.rentalId}`} className={styles.waitingBtn} style={{ textDecoration: 'none' }}>
                         Waiting for Owner Approval <ChevronRight size={18} />
                      </Link>
                    )}
                    {rental.status === 'Completed' && !rental.productRating && (
                      <Link href={`/rate-rental/${rental.rentalId}`} className={styles.rateBtn}>
                        Rate Your Experience <Star size={16} style={{ marginLeft: '8px' }} />
                      </Link>
                    )}
                    {rental.status === 'Completed' && !rental.recurringId && (
                      <button
                        onClick={() => router.push(`/advanced-booking/${productData.productId}?recurring=1`)}
                        className={styles.rateBtn}
                        style={{ marginTop: '8px', width: '100%' }}
                      >
                        Set as Recurring
                      </button>
                    )}
                  </div>
                )}

                {rental.role === 'vendor' && rental.status === 'ReturnRequested' && (
                  <Link href={`/owner-confirm-return/${rental.rentalId}`} className={styles.returnBtn}>
                    Confirm Return & Rate Renter <ChevronRight size={18} />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <ViewSwitcherModal
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        activeView={viewMode}
        onSelect={(view) => setViewMode(view)}
      />

      <RatingPromptModal 
        rental={unratedRental} 
        onClose={() => setUnratedRental(null)} 
      />
    </div>
  );
}
