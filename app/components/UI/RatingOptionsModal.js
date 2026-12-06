'use client';

import { X, User, ShoppingBag, History, Star } from 'lucide-react';
import styles from './RatingOptionsModal.module.css';

export default function RatingOptionsModal({ isOpen, onClose, activeType, onSelect }) {
  if (!isOpen) return null;

  const options = [
    { 
      id: 'vendor', 
      title: 'Rate Vendor', 
      subtitle: 'Rate the product owner', 
    },
    { 
      id: 'customer', 
      title: 'Rate Customer', 
      subtitle: 'Rate the renter', 
    },
    { 
      id: 'product', 
      title: 'Rate Product', 
      subtitle: 'Rate the product quality', 
    },
    { 
      id: 'history', 
      title: 'Review History', 
      subtitle: 'View all reviews', 
    }
  ];

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>Rating Options</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className={styles.optionsList}>
          {options.map((opt) => (
            <button 
              key={opt.id} 
              className={`${styles.optionBtn} ${activeType === opt.id ? styles.active : ''}`}
              onClick={() => {
                onSelect(opt.id);
                onClose();
              }}
            >
              <div className={styles.optionTitle}>{opt.title}</div>
              <div className={styles.optionSubtitle}>{opt.subtitle}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

