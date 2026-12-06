'use client';
import { ArrowLeft, ChevronLeft, ChevronRight, CalendarCheck, Star, MapPin, Calendar, ShieldCheck, MessageSquare, ChevronDown, User, Bell } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import styles from '../Product.module.css';
import { api, IMAGE_BASE_URL, getImageUrl } from '@/lib/api';
import StarRating from '../../../components/UI/StarRating';

export default function ProductDetailsPage({ params }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const startDate = searchParams.get('startDate');
  const endDate = searchParams.get('endDate');

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  
  const [showReviews, setShowReviews] = useState(false);
  const [ownerReviews, setOwnerReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);


  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const id = (await params).id;
        const storedUser = localStorage.getItem('user');
        const currentUser = storedUser ? JSON.parse(storedUser) : null;
        const queryParams = [];
        if (startDate && endDate) {
          queryParams.push(`startDate=${encodeURIComponent(startDate)}`);
          queryParams.push(`endDate=${encodeURIComponent(endDate)}`);
        }
        const viewerId = currentUser?.id || currentUser?.userId;
        if (viewerId) queryParams.push(`viewerId=${encodeURIComponent(viewerId)}`);
        const dateQuery = queryParams.length ? `?${queryParams.join('&')}` : '';
        const data = await api.get(`/Products/${id}${dateQuery}`);
        setProduct(data);

        // Get the signed-in user for booking restrictions.
        const userStr = storedUser;
        if (userStr) {
          const u = JSON.parse(userStr);
          setCurrentUser(u);
        }
      } catch (err) {
        console.error('Failed to fetch product details:', err);
      } finally {
        setLoading(false);
      }
    };
    setIsLoggedIn(!!localStorage.getItem('token'));
    fetchProduct();
  }, [params, startDate, endDate]);

  const toggleReviews = async () => {
    if (!showReviews && ownerReviews.length === 0) {
      setLoadingReviews(true);
      try {
        const data = await api.get(`/users/profile/${product.owner?.userId || product.owner?.id}`);
        setOwnerReviews(data.reviewsAsOwner || []);
      } catch (err) {
        console.error('Failed to fetch owner reviews:', err);
      } finally {
        setLoadingReviews(false);
      }
    }
    setShowReviews(!showReviews);
  };

  if (loading) return <div className={styles.container}><p>Loading product...</p></div>;
  if (!product) return <div className={styles.container}><p>Product not found.</p></div>;

  const images = product.images?.length > 0
    ? product.images
    : [{ imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80' }];

  const formatDates = (start, end) => {
    if (!start || !end) return 'Available for Booking';
    const s = new Date(start).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const e = new Date(end).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `Available from ${s} to ${e}`;
  };

  const formatMemberSince = (dateStr) => {
    if (!dateStr) return 'Jan 2023';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  return (
    <div className={styles.container}>
      <div className={styles.imageCarousel}>
        <img
          src={getImageUrl(images[activeImage])}
          alt={product.title}
        />

        <div className={styles.topBar}>
          <Link href="/home" className={styles.backBtn}>
            <ArrowLeft size={20} />
          </Link>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <span className={styles.badgeAvailable} style={{ 
              backgroundColor: product.status === 'Available' ? 'rgba(34, 197, 94, 0.9)' : 'rgba(234, 88, 12, 0.9)' 
            }}>
              {product.status}
            </span>
          </div>
        </div>

        {images.length > 1 && (
          <>
            <button
              className={`${styles.carouselNav} ${styles.left}`}
              onClick={() => setActiveImage(prev => (prev === 0 ? images.length - 1 : prev - 1))}
            >
              <ChevronLeft size={20} />
            </button>
            <button
              className={`${styles.carouselNav} ${styles.right}`}
              onClick={() => setActiveImage(prev => (prev === images.length - 1 ? 0 : prev + 1))}
            >
              <ChevronRight size={20} />
            </button>

            <div className={styles.dots}>
              {images.map((_, i) => (
                <div
                  key={i}
                  className={`${styles.dot} ${activeImage === i ? styles.active : ''}`}
                  onClick={() => setActiveImage(i)}
                ></div>
              ))}
            </div>
          </>
        )}
      </div>

      <div className={styles.content}>
        {startDate && endDate ? (
          <div className={styles.availabilityBanner}>
            <CalendarCheck className={styles.bannerIcon} size={24} />
            <div>
              <span className={styles.bannerTitle}>Product Availability</span>
              <span className={styles.bannerDates}>{formatDates(startDate, endDate)}</span>
            </div>
          </div>
        ) : (
          <div className={styles.guestBanner}>
            <div className={styles.guestBannerIcon}>
              <Calendar size={24} color="var(--primary)" />
            </div>
            <div className={styles.guestBannerText}>
              <div className={styles.guestBannerTitle}>Select Dates to Check Availability</div>
              <div className={styles.guestBannerSubtitle}>Return to home screen to select your rental dates</div>
            </div>
          </div>
        )}

        {product.status === 'Rented' && (
          <div style={{
            margin: '15px 0',
            padding: '14px 16px',
            backgroundColor: '#fff7ed',
            border: '1px solid #fed7aa',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <Bell size={24} color="#ea580c" style={{ flexShrink: 0 }} />
            <div>
              <div style={{ fontWeight: '700', color: '#9a3412', fontSize: '14px' }}>Currently Rented Out</div>
              <div style={{ fontSize: '12px', color: '#c2410c', marginTop: '2px' }}>
                Search for this item while it is rented to automatically activate an availability alert.
              </div>
            </div>
          </div>
        )}

        <h1 className={styles.title}>{product.title}</h1>

        <div className={styles.metaRow}>
          <div className={styles.rating}>
            <StarRating rating={product.avgRating ?? product.AvgRating ?? product.averageRating ?? product.AverageRating} size={16} />
            <span>({product.reviewCount || 0} reviews)</span>
          </div>
          <div className={styles.location}>
            <MapPin size={16} color="#64748b" />
            <span>{product.location || 'Karachi, Sindh'}</span>
          </div>
        </div>

        <div className={styles.priceBlock}>
          <div className={styles.priceLabel}>Rental Price</div>
          <div>
            <span className={styles.priceValue}>Rs. {product.pricePerDay?.toLocaleString()}</span>
            <span className={styles.priceUnit}>/day</span>
          </div>
        </div>

        <div className={styles.conditionBlock}>
          <div className={styles.conditionHeader}>
            <span>Condition</span>
            <span className={styles.conditionValue}>{product.condition}/10</span>
          </div>
          <div className={styles.conditionBarBg}>
            <div className={styles.conditionBarFill} style={{ width: `${product.condition * 10}%` }}></div>
          </div>
        </div>

        <h3 className={styles.sectionTitle}>Description</h3>
        <p className={styles.description}>
          {product.description || "High-performance gaming laptop with RTX 3060, 16GB RAM, and 512GB SSD. Perfect for gaming, video editing, and heavy multitasking. Laptop comes with original charger and gaming mouse."}
        </p>

        <div className={styles.ownerProfile}>
          {product.owner?.profilePicture ? (
            <img
              src={`${IMAGE_BASE_URL}${product.owner.profilePicture}`}
              alt={product.owner?.username}
              className={styles.ownerAvatar}
            />
          ) : (
            <div className={styles.ownerAvatarPlaceholder}>
              <User size={24} color="#64748b" />
            </div>
          )}
          <div className={styles.ownerInfo}>
            <div className={styles.ownerName}>{product.owner?.username || 'Ahmed Khan'}</div>
            <div 
              className={styles.ownerMeta} 
              onClick={toggleReviews}
              style={{ cursor: 'pointer' }}
            >
              <Star size={12} className={styles.starIcon} />
              <span style={{ textDecoration: 'underline' }}>{product.owner?.avgOwnerRating?.toFixed(1) || '0.0'} ({product.owner?.reviewCount || 0} reviews)</span>
              <ChevronDown size={12} style={{ transform: showReviews ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s' }} />
            </div>
            <div className={styles.ownerMeta}>
              Member since {formatMemberSince(product.owner?.createdAt)}
            </div>
          </div>
          <button className={styles.chatBtn} onClick={(e) => e.stopPropagation()}>
            <MessageSquare size={20} />
          </button>
        </div>

        {showReviews && (
          <div className={styles.reviewsDropdown}>
            {loadingReviews ? (
              <p className={styles.loadingText}>Loading reviews...</p>
            ) : ownerReviews.length === 0 ? (
              <p className={styles.noReviewsText}>No reviews for this owner yet.</p>
            ) : (
              <div className={styles.reviewsList}>
                {ownerReviews.map((rev, idx) => (
                  <div key={idx} className={styles.reviewItem}>
                    <div className={styles.reviewHeader}>
                      <span className={styles.reviewerName}>{rev.renterName}</span>
                      <div className={styles.reviewRating}>
                        <Star size={10} fill="currentColor" />
                        <span>{rev.ownerRating}</span>
                      </div>
                    </div>
                    <p className={styles.reviewText}>{rev.ownerReview || "No comment provided."}</p>
                    <div className={styles.reviewDate}>{new Date(rev.date).toLocaleDateString()}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className={styles.badgesRow}>
          <div className={styles.infoBadge}>
            <CalendarCheck size={24} color="var(--primary)" />
            <div>
              <div className={styles.infoBadgeTitle}>Advance</div>
              <div className={styles.infoBadgeValue}>Booking</div>
            </div>
          </div>

          <div className={styles.infoBadge}>
            <ShieldCheck size={24} color="#22c55e" />
            <div>
              <div className={styles.infoBadgeTitle}>Verified</div>
              <div className={styles.infoBadgeValue}>Owner</div>
            </div>
          </div>
        </div>

        <div className={styles.bottomAction}>
          {isLoggedIn ? (
            product.owner?.userId === currentUser?.id || product.owner?.id === currentUser?.id ? (
              <div className={styles.ownerWarning}>
                You cannot book your own product
              </div>
            ) : product.status !== 'Available' ? (
              <div className={styles.ownerWarning} style={{ background: '#fee2e2', color: '#ef4444', border: '1px solid #fecaca' }}>
                This product is currently {product.status} and cannot be booked.
              </div>
            ) : (
              <Link
                href={`/advanced-booking/${product.productId}${startDate ? `?startDate=${startDate}&endDate=${endDate}` : ''}`}
                className={styles.bookBtn}
              >
                Book Now
              </Link>
            )
          ) : (
            <Link href="/login" className={styles.signInBtn}>
              Sign In to Book
            </Link>
          )}
        </div>
      </div>

    </div>
  );
}
