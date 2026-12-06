'use client';

import { X, Calendar, MapPin } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import styles from './FilterModal.module.css';

export default function FilterModal({ 
  isOpen, 
  onClose, 
  onApply, 
  categories = [],
  initialRadius = null,
  initialCategory = 'All',
  initialAvailability = 'Show All'
}) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || 'All');
  const [availability, setAvailability] = useState(initialAvailability || 'Show All');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [numDays, setNumDays] = useState(1);
  const [radiusKm, setRadiusKm] = useState(initialRadius);

  useEffect(() => {
    if (isOpen) {
      setSelectedCategory(initialCategory || 'All');
      setAvailability(initialAvailability || 'Show All');
      setRadiusKm(initialRadius);
    }
  }, [isOpen, initialRadius, initialCategory, initialAvailability]);

  if (!isOpen) return null;

  const handleApply = () => {
    const end = new Date(startDate);
    end.setDate(end.getDate() + parseInt(numDays));
    const endDate = end.toISOString().split('T')[0];

    onApply({
      startDate,
      endDate,
      category: selectedCategory === 'All' ? null : selectedCategory,
      availability,
      radiusKm: radiusKm ? parseFloat(radiusKm) : null
    });
    onClose();
  };

  const radiusOptions = [
    { label: 'Off', value: null },
    { label: '2 km', value: 2 },
    { label: '3 km', value: 3 },
    { label: '4 km', value: 4 },
    { label: '5 km', value: 5 },
    { label: '10 km', value: 10 },
    { label: '20 km', value: 20 },
  ];

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2 className={styles.title}>Filters</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        {/* Nearby Radius Filter */}
        <div className={styles.section}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <h3 className={styles.sectionTitle} style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <MapPin size={18} color="var(--primary)" /> Nearby Radius
            </h3>
            {radiusKm && (
              <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--primary)' }}>
                Within {radiusKm} km
              </span>
            )}
          </div>
          <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '12px' }}>
            Show products located within a specific distance from you
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
            {radiusOptions.map(opt => (
              <button
                key={opt.label}
                type="button"
                className={`${styles.categoryBtn} ${radiusKm === opt.value ? styles.active : ''}`}
                style={{ padding: '10px 6px', fontSize: '13px', textAlign: 'center' }}
                onClick={() => setRadiusKm(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Rental Period</h3>
          
          <span className={styles.label}>Start Date</span>
          <div className={styles.inputWrapper}>
            <input 
              type="date" 
              value={startDate} 
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => setStartDate(e.target.value)}
              className={styles.input} 
            />
          </div>

          <span className={styles.label}>Number of Days</span>
          <div className={styles.inputWrapper}>
            <input 
              type="number" 
              value={numDays} 
              onChange={(e) => setNumDays(e.target.value)}
              className={styles.input} 
              min="1"
            />
          </div>
        </div>

        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Category</h3>
          <div className={styles.grid2}>
            <button 
              className={`${styles.categoryBtn} ${selectedCategory === 'All' ? styles.active : ''}`}
              onClick={() => setSelectedCategory('All')}
            >
              All
            </button>
            {categories.map(cat => (
              <button 
                key={cat.categoryId}
                className={`${styles.categoryBtn} ${selectedCategory === cat.categoryId ? styles.active : ''}`}
                onClick={() => setSelectedCategory(cat.categoryId)}
              >
                {cat.categoryName}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Availability</h3>
          <div className={styles.availRow}>
            <button 
              className={`${styles.availBtn} ${availability === 'Available Only' ? styles.active : ''}`}
              onClick={() => setAvailability('Available Only')}
            >
              Available Only
              <div className={`${styles.radioCircle} ${availability === 'Available Only' ? styles.active : ''}`}></div>
            </button>
            <button 
              className={`${styles.availBtn} ${availability === 'Show All' ? styles.active : ''}`}
              onClick={() => setAvailability('Show All')}
            >
              Show All
              <div className={`${styles.radioCircle} ${availability === 'Show All' ? styles.active : ''}`}></div>
            </button>
          </div>
        </div>

        <div className={styles.footer}>
          <button className={styles.resetBtn} onClick={() => {
            setSelectedCategory('All');
            setAvailability('Show All');
            setRadiusKm(null);
          }}>Reset</button>
          <button className={styles.applyBtn} onClick={handleApply}>
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
}
