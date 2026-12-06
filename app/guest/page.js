'use client';
import { Eye, LogIn, Search, MapPin, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import styles from './Guest.module.css';
import { api, getImageUrl } from '@/lib/api';
import ProductDetailModal from '../components/UI/ProductDetailModal';
import StarRating from '../components/UI/StarRating';

export default function GuestPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await api.get('/products');
        setProducts(data);
      } catch (err) {
        console.error('Failed to fetch products for guest:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(p => 
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.location?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.guestInfo}>
          <Eye className={styles.guestIcon} />
          <div className={styles.guestText}>
            <div className={styles.guestTitleRow}>
              <span className={styles.guestTitle}>Guest Mode</span>
              <span className={styles.limitedBadge}>LIMITED</span>
            </div>
            <span className={styles.guestSubtitle}>Browsing only</span>
          </div>
        </div>
        <Link href="/login" className={styles.signInBtnSmall}>
          <LogIn size={14} /> Sign In
        </Link>
      </header>

      <div className={styles.searchBar} style={{ opacity: 1 }}>
        <Search className={styles.searchIcon} />
        <input 
          type="text" 
          placeholder="Search for items..." 
          className={styles.searchInput} 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className={styles.banner}>
        <h3 className={styles.bannerTitle}>You're in Guest Mode</h3>
        <p className={styles.bannerText}>
          You can view all listings, but to book, chat, or list products, you need to sign in.
        </p>
        <Link href="/signup" className={styles.bannerBtn}>
          Create Account or Sign In
        </Link>
      </div>

        <div>
          <div className={styles.sectionHeader}>
            <h3 className={styles.sectionTitle}>All Listings ({filteredProducts.length})</h3>
            <span className={styles.sectionAction}>Sign in to filter</span>
          </div>
          
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
              <Loader2 className={styles.spinner} />
            </div>
          ) : (
            <div className={styles.productsGrid} style={{ marginTop: '15px' }}>
              {filteredProducts.map(p => (
                <div 
                  key={p.productId} 
                  className={styles.productCard}
                  onClick={() => setSelectedProduct(p)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className={styles.productImageWrapper}>
                    <img
                      src={getImageUrl(p) || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80'}
                      alt={p.title}
                    />
                    {p.status === 'Available' ? (
                      <span className={styles.badge}>Available</span>
                    ) : (
                      <span className={`${styles.badge} ${styles.rented}`}>Rented</span>
                    )}
                  </div>
                  <div className={styles.productInfo}>
                    <h4 className={styles.productTitle}>{p.title}</h4>
                    <div className={styles.productRating}>
                      <StarRating rating={p.avgRating ?? p.AvgRating ?? p.averageRating ?? p.AverageRating} />
                    </div>
                    <div className={styles.productPrice}>Rs. {p.pricePerDay}/day</div>
                    <div className={styles.locationRow}>
                      <MapPin size={10} />
                      <span>{p.location || 'Karachi, Sindh'}</span>
                    </div>
                  </div>
                </div>
              ))}
              {filteredProducts.length === 0 && !loading && (
                <div style={{ textAlign: 'center', gridColumn: '1/-1', padding: '2rem', color: 'var(--text-muted)' }}>
                  No products found matching your search.
                </div>
              )}
            </div>
          )}
        </div>

      {selectedProduct && (
        <ProductDetailModal 
          product={selectedProduct} 
          onClose={() => setSelectedProduct(null)} 
        />
      )}

      <Link href="/login" className={styles.floatingBtn}>
        Sign In to Book & List Products
      </Link>
    </div>
  );
}
