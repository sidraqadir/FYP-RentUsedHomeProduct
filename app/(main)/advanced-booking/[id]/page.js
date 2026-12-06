'use client';
import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { ArrowLeft, CreditCard, Calendar, Info, Loader2, Truck, MapPin, Bell } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import styles from '../AdvancedBooking.module.css';
import { api } from '@/lib/api';

const LocationPickerMap = dynamic(() => import('@/app/components/Map/LocationPickerMap'), { ssr: false });

const getLocalDate = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const getLocalDateTime = () => {
  const date = new Date(Date.now() + 5 * 60 * 1000);
  // datetime-local expects local wall-clock time, while toISOString is UTC.
  const localTime = new Date(date.getTime() - date.getTimezoneOffset() * 60 * 1000);
  return localTime.toISOString().slice(0, 16);
};

export default function AdvancedBookingPage({ params }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialStart = searchParams.get('startDate') || getLocalDate();
  const initialEnd = searchParams.get('endDate') || '';
  const startAsRecurring = searchParams.get('recurring') === '1';

  const [product, setProduct] = useState(null);
  const [startDate, setStartDate] = useState(initialStart);
  const [numDays, setNumDays] = useState(1);
  const [endDate, setEndDate] = useState(initialEnd);
  const [availability, setAvailability] = useState({ loading: false, available: true, message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [user, setUser] = useState(null);
  const [deliveryType, setDeliveryType] = useState('SelfPickup');
  const [riderRadius, setRiderRadius] = useState(3);
  const [riders, setRiders] = useState([]);
  const [selectedRider, setSelectedRider] = useState(null);
  const [ridersLoading, setRidersLoading] = useState(false);
  const [pickupLocation, setPickupLocation] = useState('');
  const [dropoffLocation, setDropoffLocation] = useState('');
  const [showPickupMap, setShowPickupMap] = useState(false);
  const [showDropoffMap, setShowDropoffMap] = useState(false);
  const [makeRecurring, setMakeRecurring] = useState(startAsRecurring);
  const [recurringFrequency, setRecurringFrequency] = useState('Weekly');
  const [firstOccurrenceDate, setFirstOccurrenceDate] = useState(getLocalDateTime());
  const [recurringDayOfWeek, setRecurringDayOfWeek] = useState(new Date().getDay());
  const [recurringOccurrences, setRecurringOccurrences] = useState(2);
  const [autoFallbackEnabled, setAutoFallbackEnabled] = useState(false);
  const [bundleName, setBundleName] = useState('');
  const [preferSameOwnerBundle, setPreferSameOwnerBundle] = useState(false);
  const [ownerProducts, setOwnerProducts] = useState([]);
  const [extraProductIds, setExtraProductIds] = useState([]);
  const [recurringSaving, setRecurringSaving] = useState(false);

  useEffect(() => {
    if (initialStart && initialEnd) {
      const start = new Date(initialStart);
      const end = new Date(initialEnd);
      const diffTime = Math.abs(end - start);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      setNumDays(diffDays || 1);
    }
  }, [initialStart, initialEnd]);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));

    const fetchProduct = async () => {
      try {
        const id = (await params).id;
        const storedUser = localStorage.getItem('user');
        const currentUser = storedUser ? JSON.parse(storedUser) : null;
        const viewerId = currentUser?.id || currentUser?.userId;
        const data = await api.get(`/products/${id}${viewerId ? `?viewerId=${encodeURIComponent(viewerId)}` : ''}`);
        setProduct(data);
        setPickupLocation(data.location || '');
      } catch (err) {
        console.error('Failed to fetch product:', err);
      }
    };
    fetchProduct();
  }, [params]);

  useEffect(() => {
    if (startDate && numDays) {
      const start = new Date(startDate);
      const end = new Date(start);
      // End date is inclusive: a 3-day booking starting on the 2nd occupies 2nd–4th.
      end.setDate(start.getDate() + parseInt(numDays) - 1);
      const endStr = end.toISOString().split('T')[0];
      setEndDate(endStr);

      if (product) checkAvailability(startDate, endStr);
    }
  }, [startDate, numDays, product]);

  useEffect(() => {
    const fetchRiders = async () => {
      if (deliveryType !== 'RiderDelivery' || !product?.latitude || !product?.longitude) return;
      setRidersLoading(true);
      try {
        const data = await api.get(`/Delivery/riders?latitude=${product.latitude}&longitude=${product.longitude}&radiusKm=${riderRadius}`);
        setRiders(data);
        setSelectedRider(current => data.find(r => r.userId === current?.userId) || null);
      } catch (error) {
        setRiders([]);
        console.error('Could not load nearby riders:', error);
      } finally { setRidersLoading(false); }
    };
    fetchRiders();
  }, [deliveryType, riderRadius, product]);

  const checkAvailability = async (start, end) => {
    setAvailability(prev => ({ ...prev, loading: true }));
    try {
      const res = await api.get(`/Rental/availability/${product.productId}?startDate=${start}&endDate=${end}`);

      setAvailability({ loading: false, available: res.available, message: res.message });
    } catch (err) {
      setAvailability({ loading: false, available: false, message: 'Could not check availability' });
    }
  };

  const handleBooking = async () => {
    if (!user) {
      alert('Please login to continue.');
      router.push('/login');
      return;
    }

    if (product.owner?.userId === user.id || product.owner?.id === user.id || product.userId === user.id) {
      alert('You cannot rent your own product.');
      return;
    }

    setSubmitting(true);
    try {
      // Ensure local date to avoid "past date" error from UTC
      const localToday = new Date();
      const localTodayStr = localToday.getFullYear() + '-' +
        String(localToday.getMonth() + 1).padStart(2, '0') + '-' +
        String(localToday.getDate()).padStart(2, '0');

      const nextDay = new Date(localToday);
      nextDay.setDate(localToday.getDate() + 1);
      const nextDayStr = nextDay.getFullYear() + '-' +
        String(nextDay.getMonth() + 1).padStart(2, '0') + '-' +
        String(nextDay.getDate()).padStart(2, '0');

      const rentalData = {
        productId: product.productId,
        ownerId: product.owner?.userId || product.owner?.id || product.userId,
        renterId: user.id || user.userId,
        startDate: startDate,
        endDate: endDate,
        totalAmount: total,
        deliveryType,
        deliveryRiderId: selectedRider?.userId || null,
        pickupLocation,
        dropoffLocation
      };

      console.log('Sending Booking Data:', rentalData);

      const res = await api.post('/Rental', rentalData);

      console.log('Booking Success:', res);
      router.push(`/book-request/${res.rentalId}`);
    } catch (err) {
      console.error('Booking API Error:', err);
      alert(`Booking Failed: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const createRecurringBooking = async () => {
    if (!user) {
      alert('Please login to create a recurring booking.');
      router.push('/login');
      return;
    }
    if (!firstOccurrenceDate) return alert('Choose a future date and time.');

    setRecurringSaving(true);
    try {
      const response = await api.post('/recurring', {
        userId: user.id || user.userId,
        productId: product.productId,
        frequency: recurringFrequency,
        firstOccurrenceDate: new Date(firstOccurrenceDate).toISOString(),
        dayOfWeek: recurringFrequency === 'Weekly' ? recurringDayOfWeek : null,
        durationDays: numDays,
        totalOccurrences: Number(recurringOccurrences),
        autoFallbackEnabled,
        extraProductIds,
        bundleName,
        preferSameOwnerBundle
      });
      if (!response.firstOccurrence?.booked) alert(`Not Available: ${response.message}`);
      else if (response.firstOccurrence?.fallbackReason) alert(`Similar Product Booked! ${response.message}`);
      else alert(response.message);
    } catch (error) {
      alert(error.message || 'Could not create recurring booking.');
    } finally {
      setRecurringSaving(false);
    }
  };

  useEffect(() => {
    if (!makeRecurring || !product?.owner?.userId) return;
    api.get(`/recurring/owner-products/${product.owner.userId}?excludeProductId=${product.productId}`)
      .then(setOwnerProducts).catch(() => setOwnerProducts([]));
  }, [makeRecurring, product]);


  if (!product) return <div className={styles.container}><p>Loading...</p></div>;

  const pricePerDay = product.pricePerDay || 0;
  const serviceFeePercent = 0.1;
  const subtotal = pricePerDay * numDays;
  const serviceFee = subtotal * serviceFeePercent;
  const total = subtotal + serviceFee;

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  const formatMonthDay = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={() => router.back()}>
          <ArrowLeft size={24} />
        </button>
        <h1 className={styles.title}>Advanced Booking</h1>
      </div>

      <div className={styles.content}>
        {product.owner?.userId === user?.id || product.owner?.id === user?.id || product.userId === user?.id ? (
          <div className={`${styles.statusBanner} ${styles.unavailable}`}>
            <div className={`${styles.statusDot} ${styles.unavailableDot}`}></div>
            <div className={styles.statusText}>
              <span className={styles.statusTitle}>Owner Restriction</span>
              <span className={styles.statusDesc}>You cannot rent your own product.</span>
            </div>
          </div>
        ) : availability.available ? (
          <div className={styles.statusBanner}>
            <div className={styles.statusDot}></div>
            <div className={styles.statusText}>
              <span className={styles.statusTitle}>Available for Selected Dates</span>
              <span className={styles.statusDesc}>This item is available from {formatMonthDay(startDate)} to {formatMonthDay(endDate)}</span>
            </div>
          </div>
        ) : (
          <div className={`${styles.statusBanner} ${styles.unavailable}`}>
            <div className={`${styles.statusDot} ${styles.unavailableDot}`}></div>
            <div className={styles.statusText}>
              <span className={styles.statusTitle}>Unavailable for Dates</span>
              <span className={styles.statusDesc}>{availability.message || 'Please select different dates'}</span>
            </div>
          </div>
        )}

        <div className={styles.card}>
          <h2 className={styles.sectionTitle}>Choose Rental Dates</h2>
          <div className={styles.formGroup}>
            <label className={styles.inputField}>
              <span className={styles.label}>Start date</span>
              <div className={styles.inputWrapper}>
                <input
                  className={styles.input}
                  type="date"
                  min={getLocalDate()}
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                />
              </div>
              <span className={styles.helperText}>Choose any future date that is available.</span>
            </label>

            <label className={styles.inputField}>
              <span className={styles.label}>Number of days</span>
              <div className={styles.inputWrapper}>
                <input
                  className={styles.input}
                  type="number"
                  min="1"
                  max="365"
                  value={numDays}
                  onChange={(event) => setNumDays(Math.max(1, Math.min(365, Number(event.target.value) || 1)))}
                />
              </div>
              <span className={styles.helperText}>Your rental will end on {formatDate(endDate)}.</span>
            </label>
          </div>
        </div>

        <div className={styles.card}>
          <h2 className={styles.sectionTitle}><Truck size={19} style={{ verticalAlign: 'middle', marginRight: 8 }} />Delivery option</h2>
          <div style={{ display: 'grid', gap: 12 }}>
            <label style={{ border: `2px solid ${deliveryType === 'SelfPickup' ? '#9333ea' : '#e2e8f0'}`, borderRadius: 14, padding: 14, cursor: 'pointer' }}>
              <input type="radio" name="delivery" checked={deliveryType === 'SelfPickup'} onChange={() => { setDeliveryType('SelfPickup'); setSelectedRider(null); }} />
              <strong style={{ marginLeft: 8 }}>Self delivery / pickup</strong><div style={{ marginLeft: 24, fontSize: 12, color: '#64748b', marginTop: 4 }}>You and the owner arrange collection yourself. No delivery fee.</div>
            </label>
            <label style={{ border: `2px solid ${deliveryType === 'RiderDelivery' ? '#9333ea' : '#e2e8f0'}`, borderRadius: 14, padding: 14, cursor: 'pointer' }}>
              <input type="radio" name="delivery" checked={deliveryType === 'RiderDelivery'} onChange={() => setDeliveryType('RiderDelivery')} />
              <strong style={{ marginLeft: 8 }}>Book a nearby delivery rider</strong><div style={{ marginLeft: 24, fontSize: 12, color: '#64748b', marginTop: 4 }}>Choose an available rider near the product, similar to ride booking.</div>
            </label>
          </div>

          {deliveryType === 'RiderDelivery' && <div style={{ marginTop: 18, background: '#f8fafc', borderRadius: 14, padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, fontWeight: 700 }}><MapPin size={17} color="#9333ea" /> Nearby riders around the product</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>{[2, 3, 4, 5, 10].map(radius => <button key={radius} type="button" onClick={() => setRiderRadius(radius)} style={{ padding: '7px 12px', borderRadius: 20, border: `1px solid ${riderRadius === radius ? '#9333ea' : '#cbd5e1'}`, background: riderRadius === radius ? '#f3e8ff' : 'white', color: '#6b21a8', cursor: 'pointer' }}>{radius} km</button>)}</div>
            {ridersLoading ? <Loader2 className={styles.spinner} size={20} /> : riders.length === 0 ? <p style={{ fontSize: 13, color: '#64748b' }}>No delivery rider is available within {riderRadius} km. Try a larger radius or use self pickup.</p> : <><p style={{ margin: '0 0 8px', fontSize: 13, color: '#166534', fontWeight: 700 }}>{riders.length} delivery rider{riders.length === 1 ? '' : 's'} available within {riderRadius} km</p><select value={selectedRider?.userId || ''} onChange={event => setSelectedRider(riders.find(rider => rider.userId === Number(event.target.value)) || null)} style={{ width: '100%', padding: 12, border: '1px solid #cbd5e1', borderRadius: 10, background: 'white' }}><option value="">Select an available delivery partner</option>{riders.map(rider => <option key={rider.userId} value={rider.userId}>{rider.username} — {rider.deliveryVehicleType || 'Vehicle'} {rider.deliveryVehicleDetails ? `(${rider.deliveryVehicleDetails})` : ''} — {rider.distanceKm} km — Free delivery</option>)}</select></>}
            <div style={{ display: 'grid', gap: 10, marginTop: 14 }}>
              <label style={{ fontSize: 13, fontWeight: 700 }}>Pickup location (where the item will be collected)<input required value={pickupLocation} onChange={event => setPickupLocation(event.target.value)} placeholder="Pickup address" style={{ display: 'block', width: '100%', marginTop: 5, padding: 10, border: '1px solid #cbd5e1', borderRadius: 8 }} /></label>
              <button type="button" onClick={() => setShowPickupMap(current => !current)} style={{ justifySelf: 'start', padding: '8px 12px', border: '1px solid #c084fc', color: '#7e22ce', background: '#faf5ff', borderRadius: 8, fontWeight: 700, cursor: 'pointer' }}><MapPin size={15} style={{ verticalAlign: 'middle', marginRight: 5 }} />{showPickupMap ? 'Hide pickup map' : 'Choose pickup on map'}</button>
              {showPickupMap && <LocationPickerMap initialLat={Number(product.latitude) || 24.8607} initialLng={Number(product.longitude) || 67.0011} initialAddress={pickupLocation} onLocationSelect={({ lat, lng, address }) => { setPickupLocation(address || `${lat}, ${lng}`); setShowPickupMap(false); }} />}
              <label style={{ fontSize: 13, fontWeight: 700 }}>Drop-off location (where the item will be delivered)<input required value={dropoffLocation} onChange={event => setDropoffLocation(event.target.value)} placeholder="Delivery address" style={{ display: 'block', width: '100%', marginTop: 5, padding: 10, border: '1px solid #cbd5e1', borderRadius: 8 }} /></label>
              <button type="button" onClick={() => setShowDropoffMap(current => !current)} style={{ justifySelf: 'start', padding: '8px 12px', border: '1px solid #c084fc', color: '#7e22ce', background: '#faf5ff', borderRadius: 8, fontWeight: 700, cursor: 'pointer' }}><MapPin size={15} style={{ verticalAlign: 'middle', marginRight: 5 }} />{showDropoffMap ? 'Hide drop-off map' : 'Choose drop-off on map'}</button>
              {showDropoffMap && <LocationPickerMap initialLat={Number(product.latitude) || 24.8607} initialLng={Number(product.longitude) || 67.0011} initialAddress={dropoffLocation} onLocationSelect={({ lat, lng, address }) => { setDropoffLocation(address || `${lat}, ${lng}`); setShowDropoffMap(false); }} />}
            </div>
          </div>}
        </div>

        <div className={styles.card}>
          <h2 className={styles.sectionTitle}><Bell size={19} style={{ verticalAlign: 'middle', marginRight: 8 }} />Make it Recurring</h2>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700 }}><input type="checkbox" checked={makeRecurring} onChange={e => setMakeRecurring(e.target.checked)} /> Repeat this booking automatically</label>
          {makeRecurring && <div style={{ display: 'grid', gap: 12, marginTop: 15 }}>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <select value={recurringFrequency} onChange={e => setRecurringFrequency(e.target.value)} style={{ padding: 10, border: '1px solid #cbd5e1', borderRadius: 8 }}><option value="SameDay">Same Day</option><option value="Daily">Date / Daily</option><option value="Weekly">Weekly</option><option value="Monthly">Monthly</option></select>
              {recurringFrequency === 'SameDay' ? <input type="time" value={firstOccurrenceDate.slice(11, 16)} onChange={e => setFirstOccurrenceDate(`${getLocalDate()}T${e.target.value}`)} style={{ padding: 10, border: '1px solid #cbd5e1', borderRadius: 8 }} /> : <input type="datetime-local" value={firstOccurrenceDate} min={getLocalDateTime()} onChange={e => setFirstOccurrenceDate(e.target.value)} style={{ padding: 10, border: '1px solid #cbd5e1', borderRadius: 8 }} />}
              <input type="number" min="2" max="12" value={recurringOccurrences} onChange={e => setRecurringOccurrences(Math.max(2, Math.min(12, Number(e.target.value) || 2)))} title="Total occurrences" style={{ width: 85, padding: 10, border: '1px solid #cbd5e1', borderRadius: 8 }} />
            </div>
            {recurringFrequency === 'Weekly' && <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((name, index) => <button type="button" key={name} onClick={() => setRecurringDayOfWeek(index)} style={{ padding: '6px 10px', borderRadius: 14, border: 0, background: recurringDayOfWeek === index ? '#7e22ce' : '#e2e8f0', color: recurringDayOfWeek === index ? 'white' : '#334155' }}>{name}</button>)}</div>}
            <label style={{ fontSize: 13 }}><input type="checkbox" checked={autoFallbackEnabled} onChange={e => setAutoFallbackEnabled(e.target.checked)} /> Smart Auto-Fallback: book best-rated similar item if this is unavailable</label>
            <label style={{ fontSize: 13 }}><input type="checkbox" checked={preferSameOwnerBundle} onChange={e => setPreferSameOwnerBundle(e.target.checked)} /> Prefer Same Owner Bundle</label>
            <input value={bundleName} onChange={e => setBundleName(e.target.value)} placeholder="Optional bundle name" style={{ padding: 10, border: '1px solid #cbd5e1', borderRadius: 8 }} />
            {ownerProducts.length > 0 && <div style={{ fontSize: 13 }}><strong>Function bundle items:</strong>{ownerProducts.map(item => <label key={item.productId} style={{ display: 'block', marginTop: 5 }}><input type="checkbox" checked={extraProductIds.includes(item.productId)} onChange={e => setExtraProductIds(old => e.target.checked ? [...old, item.productId] : old.filter(id => id !== item.productId))} /> {item.title}</label>)}</div>}
            <button type="button" onClick={createRecurringBooking} disabled={recurringSaving} style={{ padding: 11, border: 0, borderRadius: 8, background: '#7e22ce', color: 'white', fontWeight: 700 }}>{recurringSaving ? 'Creating...' : 'Create Recurring Booking'}</button>
          </div>}
        </div>

        <div className={styles.summaryCard}>
          <h2 className={styles.sectionTitle}>Booking Summary</h2>

          <div className={styles.summaryRow}>
            <span className={styles.summaryLabelClean}>Rs. {pricePerDay.toLocaleString()} × {numDays} day{numDays > 1 ? 's' : ''}</span>
            <span className={styles.summaryValueClean}>Rs. {subtotal.toLocaleString()}</span>
          </div>
          {deliveryType === 'RiderDelivery' && <div className={styles.summaryRow}><span className={styles.summaryLabelFee}>Delivery rider</span><span className={styles.summaryValueFee}>{selectedRider ? 'Free' : 'Select a rider'}</span></div>}

          <div className={styles.summaryRow}>
            <span className={styles.summaryLabelFee}>Service Fee (10%)</span>
            <span className={styles.summaryValueFee}>Rs. {serviceFee.toLocaleString()}</span>
          </div>

          <div className={styles.divider}></div>

          <div className={styles.totalRow}>
            <span className={styles.totalLabel}>Total</span>
            <span className={styles.totalValue}>Rs. {total.toLocaleString()}</span>
          </div>
        </div>

        <div className={styles.termsCard}>
          <h3 className={styles.termsTitle}>Rental Terms</h3>
          <ul className={styles.termsList}>
            <li className={styles.termItem}>Payment is required to confirm booking</li>
            <li className={styles.termItem}>Item must be returned in same condition</li>
            <li className={styles.termItem}>Late returns incur additional charges</li>
            <li className={styles.termItem}>Security deposit may be required</li>
            <li className={styles.termItem}>Cancellation policy applies</li>
          </ul>
        </div>

        <button
          className={styles.submitBtn}
          onClick={handleBooking}
          disabled={submitting || !availability.available || (deliveryType === 'RiderDelivery' && (!selectedRider || !pickupLocation.trim() || !dropoffLocation.trim())) || (product.owner?.userId === user?.id || product.owner?.id === user?.id || product.userId === user?.id)}
        >
          {submitting ? (
            <Loader2 className={styles.spinner} />
          ) : (
            <>
              <CreditCard size={20} />
              Send Booking Request
            </>
          )}
        </button>
      </div>
    </div>
  );
}
