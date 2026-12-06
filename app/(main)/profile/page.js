'use client';

import { User as UserIcon, Settings, Package, History, Heart, LogOut, ChevronRight, ShieldCheck, Star, Camera, Loader2, Truck } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import styles from './Profile.module.css';
import { api, IMAGE_BASE_URL } from '@/lib/api';
import { formatRatingValue } from '../../components/UI/StarRating';
import { PAKISTANI_CITIES } from '@/lib/constants';

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deliverySaving, setDeliverySaving] = useState(false);
  const [vehicleType, setVehicleType] = useState('Bike');
  const [vehicleDetails, setVehicleDetails] = useState('');
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [citySaving, setCitySaving] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      router.push('/login');
      return;
    }

    const user = JSON.parse(storedUser);
    const fetchProfile = async () => {
      try {
        const data = await api.get(`/users/profile/${user.userId || user.id}`);
        setProfile(data);
        setSelectedCity(data.city || '');
        setVehicleType(data.deliveryVehicleType || 'Bike');
        setVehicleDetails(data.deliveryVehicleDetails || '');
        setVehiclePlate(data.deliveryVehiclePlate || '');
      } catch (err) {
        console.error('Failed to fetch profile:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const handleCitySwitch = async (event) => {
    event.preventDefault();
    if (!selectedCity || selectedCity === profile?.city) return;

    setCitySaving(true);
    try {
      const storedUser = JSON.parse(localStorage.getItem('user'));
      const userId = storedUser.userId || storedUser.id;
      const result = await api.put(`/users/${userId}/city`, { city: selectedCity });

      setProfile(previous => ({ ...previous, city: result.city }));
      storedUser.city = result.city;
      localStorage.setItem('user', JSON.stringify(storedUser));
      alert(`City switched to ${result.city}. You will now see listings from this city.`);
      router.push('/home');
    } catch (error) {
      alert(error.message || 'Could not switch city. Please try again.');
    } finally {
      setCitySaving(false);
    }
  };

  const updateRiderAvailability = () => {
    if (!navigator.geolocation) return alert('Location access is required for nearby delivery requests.');
    setDeliverySaving(true);
    navigator.geolocation.getCurrentPosition(async position => {
      try {
        const storedUser = JSON.parse(localStorage.getItem('user'));
        await api.put('/Delivery/rider-location', {
          userId: storedUser.userId || storedUser.id,
          latitude: Number(position.coords.latitude.toFixed(7)),
          longitude: Number(position.coords.longitude.toFixed(7)),
          isAvailable: !profile.deliveryAvailable,
        });
        setProfile(previous => ({ ...previous, deliveryAvailable: !previous.deliveryAvailable }));
      } catch (error) { alert(error.message || 'Could not update delivery availability.'); }
      finally { setDeliverySaving(false); }
    }, () => { setDeliverySaving(false); alert('Please allow location access to become available.'); });
  };

  const registerDeliveryService = async (event) => {
    event.preventDefault();
    setDeliverySaving(true);
    try {
      const storedUser = JSON.parse(localStorage.getItem('user'));
      await api.post('/Delivery/register-service', {
        userId: storedUser.userId || storedUser.id,
        vehicleType,
        vehicleDetails,
        vehiclePlate,
      });
      setProfile(previous => ({ ...previous, role: 'DeliveryRider', deliveryAvailable: false, deliveryVehicleType: vehicleType, deliveryVehicleDetails: vehicleDetails, deliveryVehiclePlate: vehiclePlate }));
      storedUser.role = 'DeliveryRider';
      localStorage.setItem('user', JSON.stringify(storedUser));
      alert('Delivery service registered. You can now go available when ready.');
    } catch (error) { alert(error.message || 'Could not register delivery service.'); }
    finally { setDeliverySaving(false); }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const storedUser = JSON.parse(localStorage.getItem('user'));
      const userId = storedUser.userId || storedUser.id;
      const data = await api.postFormData(`/users/upload-profile-picture/${userId}`, formData);
      setProfile(prev => ({ ...prev, profilePicture: data.profilePicture }));
      
      // Update localStorage with new picture
      storedUser.profilePicture = data.profilePicture;
      localStorage.setItem('user', JSON.stringify(storedUser));
    } catch (err) {
      console.error('Failed to upload profile picture:', err);
      alert('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const menuItems = [
    { name: 'My Listings', icon: Package, path: '/my-listings' },
    { name: 'My Rentals', icon: History, path: '/my-rentals' },
    { name: 'My Reviews', icon: Star, path: '/my-ratings' },
    { name: 'Favorites', icon: Heart, path: '#' },
    { name: 'Security & Password', icon: ShieldCheck, path: '#' },
    { name: 'Account Settings', icon: Settings, path: '#' },
  ];

  if (loading) return <div className={styles.container}><p>Loading profile...</p></div>;

  return (
    <div className={styles.container}>
      <div className={styles.profileHeader}>
        <div className={styles.avatarWrapper}>
          {(profile?.profilePicture || profile?.ProfilePicture) ? (
            <img 
              src={`${IMAGE_BASE_URL}${profile?.profilePicture || profile?.ProfilePicture}`} 
              alt="User Avatar" 
              className={styles.avatar} 
            />
          ) : (
            <div className={styles.avatarPlaceholder}>
              <UserIcon size={60} color="#cbd5e1" />
            </div>
          )}
          
          <button 
            className={styles.cameraBtn} 
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? <Loader2 size={14} className={styles.spinner} /> : <Camera size={14} />}
          </button>
          <input 
            type="file" 
            hidden 
            ref={fileInputRef} 
            onChange={handleImageUpload} 
            accept="image/*" 
          />
        </div>
        <div className={styles.info}>
          <h1 className={styles.name}>{profile?.username || 'User'}</h1>
          <p className={styles.email}>{profile?.email}</p>
          <div className={styles.statsRow}>
            <div className={styles.statBox}>
              <span className={styles.statValue}>{profile?.itemsListedCount ?? profile?.ItemsListedCount ?? 0}</span>
              <span className={styles.statLabel}>Items Listed</span>
            </div>
            <div className={styles.statBox}>
              <span className={styles.statValue}>{profile?.reviewsAsRenter?.length || 0}</span>
              <span className={styles.statLabel}>Rented</span>
            </div>
            <div className={styles.statBox}>
              <span className={styles.statValue}>
                {formatRatingValue(profile?.avgOwnerRating ?? profile?.AvgOwnerRating ?? profile?.avgRating ?? profile?.AvgRating)}
              </span>
              <span className={styles.statLabel}>Rating</span>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Contact Information</h2>
        <div className={styles.contactList}>
          <div className={styles.contactItem}>
            <span className={styles.contactLabel}>Email Address</span>
            <span className={styles.contactValue}>{profile?.email}</span>
          </div>
          <div className={styles.contactItem}>
            <span className={styles.contactLabel}>Phone Number</span>
            <span className={styles.contactValue}>{profile?.phoneNo || 'N/A'}</span>
          </div>
          <div className={styles.contactItem}>
            <span className={styles.contactLabel}>City</span>
            <span className={styles.contactValue}>{profile?.city || 'N/A'}</span>
          </div>
        </div>
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Switch City</h2>
        <p style={{ color: '#64748b', fontSize: 14, margin: '0 0 14px' }}>
          Moved to a new city? Switch your city to browse and rent listings available there.
        </p>
        <form onSubmit={handleCitySwitch} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <select
            value={selectedCity}
            onChange={(event) => setSelectedCity(event.target.value)}
            aria-label="Select your current city"
            style={{ minWidth: 190, padding: 10, border: '1px solid #cbd5e1', borderRadius: 8, background: 'white' }}
          >
            <option value="" disabled>Select City</option>
            {PAKISTANI_CITIES.map(city => <option key={city} value={city}>{city}</option>)}
          </select>
          <button
            type="submit"
            disabled={citySaving || !selectedCity || selectedCity === profile?.city}
            style={{ padding: '10px 15px', border: 0, borderRadius: 8, background: '#9333ea', color: 'white', fontWeight: 700, cursor: 'pointer', opacity: citySaving || selectedCity === profile?.city ? 0.65 : 1 }}
          >
            {citySaving ? 'Switching...' : 'Switch city'}
          </button>
        </form>
      </div>

      {profile?.role === 'Courier' && <div className={styles.section}>
        <h2 className={styles.sectionTitle}><Truck size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />Courier Access</h2>
        <p style={{ color: '#64748b', fontSize: 14, margin: '0 0 14px' }}>Open your courier workspace or update your vehicle and location details anytime.</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link href="/courier-dashboard" style={{ padding: '11px 15px', borderRadius: 8, background: '#16a34a', color: 'white', textDecoration: 'none', fontWeight: 700 }}>Open Courier Dashboard</Link>
          <Link href="/courier-setup" style={{ padding: '11px 15px', borderRadius: 8, border: '1px solid #9333ea', color: '#7e22ce', textDecoration: 'none', fontWeight: 700 }}>Edit Courier Setup</Link>
        </div>
      </div>}

      {profile?.role === 'DeliveryRider' && !profile?.deliveryVehicleDetails && <div className={styles.section}>
        <h2 className={styles.sectionTitle}><Truck size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />Offer delivery service</h2>
        <p style={{ color: '#64748b', fontSize: 14 }}>Register your bike, car or other vehicle to receive nearby delivery requests.</p>
        <form onSubmit={registerDeliveryService} style={{ display: 'grid', gap: 10, marginTop: 14 }}>
          <select value={vehicleType} onChange={event => setVehicleType(event.target.value)} style={{ padding: 10, border: '1px solid #cbd5e1', borderRadius: 8 }}>
            <option value="Bike">Bike / Motorcycle</option>
            <option value="Car">Car</option>
            <option value="Suzuki">Suzuki / Carry</option>
            <option value="Rickshaw">Rickshaw</option>
            <option value="Van">Van</option>
            <option value="Loader">Loader / Mini truck</option>
            <option value="Other">Other vehicle</option>
          </select>
          <input required value={vehicleDetails} onChange={event => setVehicleDetails(event.target.value)} placeholder="Vehicle make / model (e.g. Honda CD 70)" style={{ padding: 10, border: '1px solid #cbd5e1', borderRadius: 8 }} />
          <input required value={vehiclePlate} onChange={event => setVehiclePlate(event.target.value)} placeholder="Registration number" style={{ padding: 10, border: '1px solid #cbd5e1', borderRadius: 8 }} />
          <button disabled={deliverySaving} style={{ padding: '11px 15px', border: 0, borderRadius: 8, background: '#9333ea', color: 'white', fontWeight: 700, cursor: 'pointer' }}>{deliverySaving ? 'Registering...' : 'Register delivery service'}</button>
        </form>
      </div>}

      {profile?.role === 'DeliveryRider' && profile?.deliveryVehicleDetails && <div className={styles.section}>
        <h2 className={styles.sectionTitle}><Truck size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />Delivery Rider Status</h2>
        <p style={{ color: '#64748b', fontSize: 14 }}>Turn availability on to share your current location with nearby rental delivery requests.</p>
        <p style={{ color: '#475569', fontSize: 14 }}><strong>{profile.deliveryVehicleType}</strong> · {profile.deliveryVehicleDetails} · {profile.deliveryVehiclePlate}</p>
        <button onClick={updateRiderAvailability} disabled={deliverySaving} style={{ marginLeft: 10, padding: '11px 15px', border: 0, borderRadius: 8, background: profile.deliveryAvailable ? '#dc2626' : '#16a34a', color: 'white', fontWeight: 700, cursor: 'pointer' }}>{deliverySaving ? 'Updating...' : profile.deliveryAvailable ? 'Go Offline' : 'Go Available'}</button>
      </div>}

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Account Management</h2>
        <div className={styles.menuList}>
          {menuItems.map((item) => (
            <Link key={item.name} href={item.path} className={styles.menuItem}>
              <div className={styles.menuItemLeft}>
                <div className={styles.iconWrapper}>
                  <item.icon size={18} />
                </div>
                {item.name}
              </div>
              <ChevronRight size={18} color="var(--text-muted)" />
            </Link>
          ))}
        </div>

        <button className={styles.logoutBtn} onClick={handleLogout}>
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </div>
  );
}
