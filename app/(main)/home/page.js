'use client';

import { MapPin, Search, Filter, Monitor, Sofa, Wrench, Utensils, TrendingUp, Package, Loader2, Calendar } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import FilterModal from '../../components/UI/FilterModal';
import styles from './Home.module.css';
import { api, getImageUrl } from '@/lib/api';
import StarRating from '../../components/UI/StarRating';

export default function HomePage() {
  const router = useRouter();
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [hasSelectedDates, setHasSelectedDates] = useState(false);
  const [filters, setFilters] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));

    fetchData();
  }, []);

  const fetchData = async (filterData = null) => {
    setLoading(true);
    try {
      const storedUser = localStorage.getItem('user');
      const u = storedUser ? JSON.parse(storedUser) : null;
      
      let productsUrl = '/Products';
      const queryParams = [];
      const viewerId = u?.id || u?.userId;
      if (viewerId) queryParams.push(`viewerId=${encodeURIComponent(viewerId)}`);
      if (filterData?.startDate && filterData?.endDate) {
        queryParams.push(`startDate=${encodeURIComponent(filterData.startDate)}`);
        queryParams.push(`endDate=${encodeURIComponent(filterData.endDate)}`);
      }
      if (queryParams.length) productsUrl += `?${queryParams.join('&')}`;

      const [catsData, productsData] = await Promise.all([
        api.get('/Categories'),
        api.get(productsUrl)
      ]);
      setCategories(catsData);
      
      // Only rentable products should appear in Explore Products. Rented items
      // are hidden both with and without a date filter.
      let filtered = productsData;
      filtered = filtered.filter(p => p.status === 'Available');
      filtered.sort((first, second) => {
        const ratingDifference = Number(second.avgRating || 0) - Number(first.avgRating || 0);
        if (ratingDifference !== 0) return ratingDifference;
        return Number(second.reviewCount || 0) - Number(first.reviewCount || 0);
      });
      setProducts(filtered);
    } catch (err) {
      console.error('Failed to fetch home data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyFilters = (filterData) => {
    setFilters(filterData);
    setHasSelectedDates(true);
    fetchData(filterData);
  };

  const getCategoryIcon = (name) => {
    const icons = {
      'Electronics': Monitor,
      'Furniture': Sofa,
      'Tools': Wrench,
      'Kitchen': Utensils,
    };
    return icons[name] || Package;
  };

  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.locationInfo}>
          <MapPin className={styles.locationIcon} />
          <div className={styles.locationText}>
            <span className={styles.locationLabel}>Location</span>
            <span className={styles.locationCity}>{user?.city || 'Karachi'}, Pakistan</span>
          </div>
        </div>
      </header>

      <div className={styles.searchRow}>
        <div className={styles.searchBar}>
          <Search className={styles.searchIcon} />
          <input 
            type="text" 
            placeholder="Search for items..." 
            className={styles.searchInput} 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearch}
          />
        </div>
        <button className={styles.filterBtn} onClick={() => setIsFilterOpen(true)}>
          <Filter />
        </button>
      </div>

      <div className={styles.mainContent}>
        {hasSelectedDates ? (
          <div className={styles.banner}>
            <div className={styles.bannerDot}></div>
            <span style={{ flex: 1 }}>
              Showing items for <strong>{new Date(filters?.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</strong> to <strong>{new Date(filters?.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</strong>
            </span>
            <button 
              onClick={() => { setHasSelectedDates(false); setFilters(null); fetchData(); }} 
              style={{ background: 'transparent', border: 'none', color: '#166534', cursor: 'pointer', textDecoration: 'underline', fontSize: '12px', fontWeight: '700' }}
            >
              Clear
            </button>
          </div>
        ) : (
          <div 
            onClick={() => setIsFilterOpen(true)}
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '16px',
              padding: '12px 18px',
              marginBottom: '25px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Calendar size={18} color="var(--primary)" />
              <span style={{ fontSize: '13px', color: '#475569', fontWeight: '500' }}>
                Planning ahead? <strong>Select rental dates</strong> to check item availability
              </span>
            </div>
            <button 
              className={styles.openFilterBtn} 
              onClick={(e) => { e.stopPropagation(); setIsFilterOpen(true); }}
              style={{ padding: '6px 14px', fontSize: '12px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <Filter size={14} />
              Set Dates
            </button>
          </div>
        )}

        <div style={{ marginBottom: '35px' }}>
          <h3 className={styles.sectionTitle}>Categories</h3>
          <div className={styles.categoryScroll}>
            {loading ? (
              <p>Loading categories...</p>
            ) : (
              categories.map((cat, idx) => {
                const Icon = getCategoryIcon(cat.categoryName);
                return (
                  <Link href={`/search?category=${cat.categoryId}`} key={cat.categoryId} className={styles.categoryItem}>
                    <Icon size={28} />
                    <span>{cat.categoryName}</span>
                  </Link>
                );
              })
            )}
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h3 className={styles.sectionTitle} style={{ margin: 0 }}>
              {products.length > 0 ? `Explore Products (${products.length})` : 'Products'}
            </h3>
            {user?.city && <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Location: {user.city}</span>}
          </div>

          <div className={styles.productsGrid}>
            {loading ? (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px' }}>
                <Loader2 className={styles.spinner} />
                <p>Finding items for you...</p>
              </div>
            ) : products.length === 0 ? (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', background: '#f8fafc', borderRadius: '20px' }}>
                <Package size={48} color="#cbd5e1" style={{ marginBottom: '15px' }} />
                <p style={{ color: '#64748b' }}>No products found in {user?.city || 'your area'}.</p>
                <button onClick={() => fetchData()} style={{ marginTop: '10px', color: 'var(--primary)', fontWeight: '600', background: 'none', border: 'none', cursor: 'pointer' }}>Refresh</button>
              </div>
            ) : (
              products.map(p => {
                const imageUrl = getImageUrl(p);
                return (
                <Link 
                  href={`/product/${p.productId}${filters?.startDate ? `?startDate=${filters.startDate}&endDate=${filters.endDate}` : ''}`} 
                  key={p.productId} 
                  className={styles.productCard}
                >
                  <div className={styles.productImageWrapper}>
                    {imageUrl && (
                      <img 
                        src={imageUrl} 
                        alt={p.title} 
                        onError={(event) => { event.currentTarget.style.display = 'none'; }}
                      />
                    )}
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
                    <div className={styles.productPrice}>Rs. {p.pricePerDay}<span>/day</span></div>
                  </div>
                </Link>
                );
              })
            )}
          </div>
        </div>
      </div>

      <FilterModal 
        isOpen={isFilterOpen} 
        onClose={() => setIsFilterOpen(false)} 
        onApply={handleApplyFilters}
        categories={categories}
      />
    </div>
  );
}
