'use client';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Star, MapPin, Calendar, ShieldCheck, MessageSquare, ChevronLeft, ChevronRight, User } from 'lucide-react';
import Link from 'next/link';
import styles from './ProductDetailModal.module.css';
import { IMAGE_BASE_URL } from '@/lib/api';
import StarRating from './StarRating';

export default function ProductDetailModal({ product, onClose }) {
  const [activeImage, setActiveImage] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Prevent body scrolling when modal is open
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  if (!product || !mounted) return null;

  const images = product.images?.length > 0
    ? product.images
    : [{ imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80' }];

  const formatMemberSince = (dateStr) => {
    if (!dateStr) return 'Jan 2023';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const modalContent = (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button className={styles.closeBtn} onClick={onClose}>
          <X size={24} />
        </button>

        <div className={styles.imageCarousel}>
          <img
            src={images[activeImage].imageUrl.startsWith('http') ? images[activeImage].imageUrl : `${IMAGE_BASE_URL}${images[activeImage].imageUrl}`}
            alt={product.title}
          />
          
          {images.length > 1 && (
            <>
              <button
                className={`${styles.carouselNav} ${styles.left}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveImage(prev => (prev === 0 ? images.length - 1 : prev - 1));
                }}
              >
                <ChevronLeft size={20} />
              </button>
              <button
                className={`${styles.carouselNav} ${styles.right}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveImage(prev => (prev === images.length - 1 ? 0 : prev + 1));
                }}
              >
                <ChevronRight size={20} />
              </button>
              <div className={styles.dots}>
                {images.map((_, i) => (
                  <div
                    key={i}
                    className={`${styles.dot} ${activeImage === i ? styles.active : ''}`}
                  ></div>
                ))}
              </div>
            </>
          )}
        </div>

        <div className={styles.content}>
          <div className={styles.guestBanner}>
            <div className={styles.guestBannerIcon}>
              <Calendar size={24} color="#9333ea" />
            </div>
            <div className={styles.guestBannerText}>
              <div className={styles.guestBannerTitle}>Select Dates to Check Availability</div>
              <div className={styles.guestBannerSubtitle}>Return to home screen to select your rental dates</div>
            </div>
          </div>

          <h1 className={styles.title}>{product.title}</h1>

          <div className={styles.metaRow}>
            <div className={styles.rating}>
              <StarRating rating={product.avgRating ?? product.AvgRating ?? product.averageRating ?? product.AverageRating} size={16} />
              <span>({product.reviewCount || 0} reviews)</span>
            </div>
            <div className={styles.location}>
              <MapPin size={16} />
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
              <span className={styles.conditionValue}>{product.condition || 9}/10</span>
            </div>
            <div className={styles.conditionBarBg}>
              <div className={styles.conditionBarFill} style={{ width: `${(product.condition || 9) * 10}%` }}></div>
            </div>
          </div>

          <h3 className={styles.sectionTitle}>Description</h3>
          <p className={styles.description}>
            {product.description || "High-performance gaming laptop with RTX 3060, 16GB RAM, and 512GB SSD. Perfect for gaming, video editing, and heavy multitasking."}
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
              <div className={styles.ownerMeta}>
                <Star size={12} className={styles.starIcon} fill="currentColor" />
                <span>{product.owner?.avgOwnerRating?.toFixed(1) || '0.0'} ({product.owner?.reviewCount || 0} reviews)</span>
              </div>
              <div className={styles.ownerMeta}>
                Member since {formatMemberSince(product.owner?.createdAt)}
              </div>
            </div>
            <div className={styles.chatBtn}>
              <MessageSquare size={20} />
            </div>
          </div>

          <div className={styles.badgesRow}>
            <div className={styles.infoBadge}>
              <Calendar size={24} color="#9333ea" />
              <div className={styles.infoBadgeTitle}>Advance</div>
              <div className={styles.infoBadgeValue}>Booking</div>
            </div>

            <div className={styles.infoBadge}>
              <ShieldCheck size={24} color="#22c55e" />
              <div className={styles.infoBadgeTitle}>Verified</div>
              <div className={styles.infoBadgeValue}>Owner</div>
            </div>
          </div>

          <Link href="/login" className={styles.signInBtn}>
            Sign In to Book
          </Link>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
