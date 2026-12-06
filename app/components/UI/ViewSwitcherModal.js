'use client';

import { X, User, ShoppingBag, History, Package } from 'lucide-react';
import styles from './ViewSwitcherModal.module.css';

export default function ViewSwitcherModal({ isOpen, onClose, activeView, onSelect }) {
  if (!isOpen) return null;

  const options = [
    { 
      id: 'vendor', 
      title: 'Vendor Product', 
      subtitle: 'Rentals of your products', 
      icon: Package,
      color: '#4f46e5' 
    },
    { 
      id: 'customer', 
      title: 'Customer', 
      subtitle: 'Items you have rented', 
      icon: ShoppingBag,
      color: '#2563eb' 
    },
    { 
      id: 'history', 
      title: 'Rental History', 
      subtitle: 'Past completed rentals', 
      icon: History,
      color: '#64748b' 
    }
  ];

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>Switch View</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className={styles.optionsList}>
          {options.map((opt) => (
            <button 
              key={opt.id} 
              className={`${styles.optionBtn} ${activeView === opt.id ? styles.active : ''}`}
              onClick={() => {
                onSelect(opt.id);
                onClose();
              }}
            >
              <div className={styles.iconWrapper} style={{ backgroundColor: activeView === opt.id ? 'rgba(255,255,255,0.2)' : '#f8fafc' }}>
                <opt.icon size={22} color={activeView === opt.id ? 'white' : '#64748b'} />
              </div>
              <div className={styles.optionText}>
                <div className={styles.optionTitle} style={{ color: activeView === opt.id ? 'white' : '#1e293b' }}>{opt.title}</div>
                <div className={styles.optionSubtitle} style={{ color: activeView === opt.id ? 'rgba(255,255,255,0.8)' : '#64748b' }}>{opt.subtitle}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
