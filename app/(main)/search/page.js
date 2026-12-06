'use client';
import { MapPin, Search, Filter, Package, TrendingUp, Loader2, Compass } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect, Suspense } from 'react';
import dynamic from 'next/dynamic';
import { useSearchParams, useRouter } from 'next/navigation';
import FilterModal from '../../components/UI/FilterModal';
import styles from './Search.module.css';
import { api, IMAGE_BASE_URL, getImageUrl } from '@/lib/api';
import StarRating from '../../components/UI/StarRating';

const NearbyFilterMap = dynamic(() => import('@/app/components/Map/NearbyFilterMap'), { ssr: false });

function SearchResultsContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const categoryId = searchParams.get('category');
  const radiusParam = searchParams.get('radius');
  const startDateParam = searchParams.get('startDate');
  const endDateParam = searchParams.get('endDate');
  const router = useRouter();
  
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState('Karachi, Pakistan');
  const [user, setUser] = useState(null);
  const [userCoords, setUserCoords] = useState({ lat: 24.8607, lng: 67.0011 }); // Karachi default
  const [radiusKm, setRadiusKm] = useState(radiusParam ? parseFloat(radiusParam) : null);
  const [showMap, setShowMap] = useState(false);
  const [availability, setAvailability] = useState('Show All');
  const [searchAlert, setSearchAlert] = useState('');

  // Detect GPS Location on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const u = JSON.parse(storedUser);
      setUser(u);
      if (u.city) setUserLocation(`${u.city}, Pakistan`);
    }

    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = parseFloat(pos.coords.latitude.toFixed(6));
          const lng = parseFloat(pos.coords.longitude.toFixed(6));
          setUserCoords({ lat, lng });
        },
        (err) => {
          console.log('GPS not active, using default coordinates');
        },
        { enableHighAccuracy: false, timeout: 5000 }
      );
    }
  }, []);

  // Update radiusKm when search param changes
  useEffect(() => {
    if (radiusParam) {
      setRadiusKm(parseFloat(radiusParam));
    } else {
      setRadiusKm(null);
    }
  }, [radiusParam]);

  // Fetch search data with location & radius
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        let endpoint = '/Products';
        const qParams = [];

        if (categoryId) qParams.push(`categoryId=${categoryId}`);
        if (startDateParam && endDateParam) {
          qParams.push(`startDate=${encodeURIComponent(startDateParam)}`);
          qParams.push(`endDate=${encodeURIComponent(endDateParam)}`);
        }
        if (userCoords?.lat && userCoords?.lng) {
          qParams.push(`userLat=${userCoords.lat}`);
          qParams.push(`userLng=${userCoords.lng}`);
        }
        if (radiusKm) {
          qParams.push(`radiusKm=${radiusKm}`);
        }
        const storedUser = localStorage.getItem('user');
        const currentUser = storedUser ? JSON.parse(storedUser) : null;
        const viewerId = currentUser?.id || currentUser?.userId;
        if (viewerId) qParams.push(`viewerId=${encodeURIComponent(viewerId)}`);

        if (qParams.length > 0) {
          endpoint += `?${qParams.join('&')}`;
        }

        const [cats, prods] = await Promise.all([
          api.get('/Categories'),
          api.get(endpoint)
        ]);
        
        setCategories(cats);
        
        let filteredProds = Array.isArray(prods) ? prods : [];

        // Query filter
        if (query) {
          filteredProds = filteredProds.filter(p => 
            p.title?.toLowerCase().includes(query.toLowerCase()) || 
            p.description?.toLowerCase().includes(query.toLowerCase())
          );
        }

        // Rented products are not listed in search results. If the requested item
        // has no available match, automatically save the rented matches so the
        // user gets an alert when one returns.
        const rentedMatches = filteredProds.filter(p => p.status !== 'Available');
        const availableMatches = filteredProds.filter(p => p.status === 'Available');
        availableMatches.sort((first, second) => {
          const ratingDifference = Number(second.avgRating || 0) - Number(first.avgRating || 0);
          if (ratingDifference !== 0) return ratingDifference;
          return Number(second.reviewCount || 0) - Number(first.reviewCount || 0);
        });
        setProducts(availableMatches);

        const searchedText = query.trim();
        if (storedUser && searchedText && availableMatches.length === 0 && rentedMatches.length > 0) {
          const currentUser = JSON.parse(storedUser);
          const response = await api.post('/Wishlist/auto-subscribe', {
            userId: currentUser.id || currentUser.userId,
            productIds: rentedMatches.map(product => product.productId)
          });
          setSearchAlert(response.message);
        } else {
          setSearchAlert('');
        }
      } catch (err) {
        console.error('Failed to fetch search results:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [query, categoryId, startDateParam, endDateParam, radiusKm, userCoords.lat, userCoords.lng, availability]);

  const handleApplyFilters = (data) => {
    const params = new URLSearchParams(searchParams);
    if (data.startDate) params.set('startDate', data.startDate);
    if (data.endDate) params.set('endDate', data.endDate);
    if (data.category) params.set('category', data.category);
    else params.delete('category');

    if (data.radiusKm) {
      params.set('radius', data.radiusKm);
      setRadiusKm(data.radiusKm);
    } else {
      params.delete('radius');
      setRadiusKm(null);
    }

    if (data.availability) {
      setAvailability(data.availability);
    }

    setIsFilterOpen(false);
    router.push(`/search?${params.toString()}`);
  };

  const handleRadiusChipClick = (val) => {
    setRadiusKm(val);
    const params = new URLSearchParams(searchParams);
    if (val) {
      params.set('radius', val);
    } else {
      params.delete('radius');
    }
    router.push(`/search?${params.toString()}`);
  };

  return (
    <div className={styles.container} style={{ paddingTop: '20px' }}>
      <header className={styles.header}>
        <div className={styles.locationInfo}>
          <MapPin className={styles.locationIcon} />
          <div className={styles.locationText}>
            <span className={styles.locationLabel}>Location</span>
            <span className={styles.locationCity}>
              {userLocation} {radiusKm ? `(Within ${radiusKm} km)` : ''}
            </span>
          </div>
        </div>
      </header>

      {/* Search Bar & Filter Button */}
      <div className={styles.searchRow}>
        <div className={styles.searchBar}>
          <Search className={styles.searchIcon} />
          <input 
            type="text" 
            placeholder="Search for items..." 
            className={styles.searchInput} 
            defaultValue={query}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                const params = new URLSearchParams(searchParams);
                if (e.target.value) params.set('q', e.target.value);
                else params.delete('q');
                router.push(`/search?${params.toString()}`);
              }
            }}
          />
        </div>
        <button className={styles.filterBtn} onClick={() => setIsFilterOpen(true)} title="Advanced Filters">
          <Filter />
        </button>
      </div>

      {/* Quick Radius Selection & Map Toggle */}
      <div className={styles.mapControlRow}>
        <div className={styles.quickRadiusBar}>
          {[
            { label: 'All Items', val: null },
            { label: '2 km', val: 2 },
            { label: '3 km', val: 3 },
            { label: '4 km', val: 4 },
            { label: '5 km', val: 5 },
            { label: '10 km', val: 10 }
          ].map(item => (
            <button
              key={item.label}
              className={`${styles.quickRadiusChip} ${radiusKm === item.val ? styles.active : ''}`}
              onClick={() => handleRadiusChipClick(item.val)}
            >
              <MapPin size={11} />
              {item.label}
            </button>
          ))}
        </div>

        <button
          className={`${styles.mapToggleBtn} ${showMap ? styles.active : ''}`}
          onClick={() => setShowMap(!showMap)}
          title="Toggle Map View"
        >
          <Compass size={15} />
          {showMap ? 'Hide Map' : 'Map View'}
        </button>
      </div>

      {/* Interactive Map with Radius Circle */}
      {showMap && (
        <div className={styles.mapSection}>
          <NearbyFilterMap
            initialLat={userCoords.lat}
            initialLng={userCoords.lng}
            initialRadius={radiusKm || 5}
            products={products}
            onFilterChange={({ lat, lng, radiusKm: newRad }) => {
              setUserCoords({ lat, lng });
              setRadiusKm(newRad);
              const params = new URLSearchParams(searchParams);
              if (newRad) params.set('radius', newRad);
              else params.delete('radius');
              router.push(`/search?${params.toString()}`);
            }}
          />
        </div>
      )}

      {/* Result Status Banner */}
      <div className={styles.greenBanner}>
        <div className={styles.greenDot}></div>
        <div className={styles.bannerText}>
          Showing results for "{query || 'All'}" {radiusKm ? `within ${radiusKm} km radius` : `in ${userLocation.split(',')[0]}`}
        </div>
      </div>
      {searchAlert && (
        <div style={{ margin: '0 0 18px', padding: '14px 16px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', color: '#1e40af', fontSize: '14px' }}>
          🔔 {searchAlert}
        </div>
      )}

      {/* Category Pills */}
      <div>
        <h3 className={styles.sectionTitle}>Categories</h3>
        <div className={styles.categoryScroll}>
          <Link 
            href={{ pathname: '/search', query: { ...(query ? { q: query } : {}), ...(startDateParam && endDateParam ? { startDate: startDateParam, endDate: endDateParam } : {}) } }} 
            className={`${styles.categoryItem} ${!categoryId ? styles.active : ''}`}
          >
            <Package size={24} />
            <span>All</span>
          </Link>
          {categories.map((cat) => (
            <Link 
              href={{ pathname: '/search', query: { ...(query ? { q: query } : {}), ...(startDateParam && endDateParam ? { startDate: startDateParam, endDate: endDateParam } : {}), category: cat.categoryId } }} 
              key={cat.categoryId} 
              className={`${styles.categoryItem} ${categoryId == cat.categoryId ? styles.active : ''}`}
            >
              <Package size={24} />
              <span>{cat.categoryName}</span>
            </Link>
          ))}
        </div>
      </div>

      <button className={styles.filterSortBtn} onClick={() => setIsFilterOpen(true)}>
        <Filter size={18} /> Filters {radiusKm ? `(Radius: ${radiusKm}km)` : ''}
      </button>

      {/* Products Grid */}
      <div>
        <h3 className={styles.sectionTitle} style={{ display: 'flex', justifyContent: 'space-between' }}>
          {loading ? 'Searching nearby items...' : `Found ${products.length} items`}
          <TrendingUp size={20} color="var(--primary)" />
        </h3>
        
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
            <Loader2 className={styles.spinner} />
          </div>
        ) : (
          <div className={styles.productsGrid}>
            {products.map(p => (
              <Link
                href={`/product/${p.productId}${startDateParam && endDateParam ? `?startDate=${startDateParam}&endDate=${endDateParam}` : ''}`}
                key={p.productId}
                className={styles.productCard}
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
                  
                  {/* Distance Proximity Badge */}
                  {p.distanceKm !== null && p.distanceKm !== undefined && (
                    <div className={styles.distanceBadge}>
                      <MapPin size={10} />
                      {p.distanceKm === 0 ? 'Nearby (< 1 km)' : `${p.distanceKm} km away`}
                    </div>
                  )}

                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                    📍 {p.location || 'Location provided'}
                  </div>
                </div>
              </Link>
            ))}
            {products.length === 0 && (
              <div style={{ textAlign: 'center', gridColumn: '1/-1', padding: '2rem', color: 'var(--text-muted)' }}>
                No available items match your search. If matching items are rented, an availability alert has been added automatically.
              </div>
            )}
          </div>
        )}
      </div>

      <FilterModal 
        isOpen={isFilterOpen} 
        onClose={() => setIsFilterOpen(false)} 
        onApply={handleApplyFilters}
        categories={categories}
        initialRadius={radiusKm}
        initialAvailability={availability}
      />
    </div>
  );
}

export default function SearchResultsPage() {
  return (
    <Suspense fallback={
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <Loader2 style={{ animation: 'spin 1s linear infinite' }} size={32} color="var(--primary)" />
      </div>
    }>
      <SearchResultsContent />
    </Suspense>
  );
}
