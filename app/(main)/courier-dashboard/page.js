'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function CourierDashboardPage() {
  const router = useRouter(); const [user, setUser] = useState(null); const [online, setOnline] = useState(false); const [activeDelivery, setActiveDelivery] = useState(null);
  const loadDelivery = (id) => api.get(`/Deliveries/active/${id}`).then(setActiveDelivery).catch(() => setActiveDelivery(null));
  useEffect(() => { const saved = localStorage.getItem('user'); if (!saved) return router.push('/login'); const current = JSON.parse(saved); if (current.role !== 'Courier') return router.push('/home'); setUser(current); const id = current.id || current.userId; api.get(`/users/profile/${id}`).then(profile => setOnline(!!profile.deliveryAvailable)).catch(() => {}); loadDelivery(id); }, []);
  const toggle = async () => { if (!user) return; const next = !online; try { await api.put(`/Users/${user.id || user.userId}/courier-status`, { isOnline: next }); setOnline(next); } catch (error) { alert(error.message); } };
  const complete = async () => { try { await api.post(`/Deliveries/${activeDelivery.rentalId}/complete?courierId=${user.id || user.userId}`, {}); setActiveDelivery(null); setOnline(true); alert('Delivery complete. You are now available for nearby renters.'); } catch (error) { alert(error.message); } };
  if (!user) return <p>Loading courier dashboard...</p>;
  return <div style={{ maxWidth: 850 }}><h1>Courier Dashboard</h1><p>Status: <strong style={{ color: online ? '#16a34a' : '#dc2626' }}>{online ? 'Online' : 'Offline'}</strong></p><button onClick={toggle} style={{ padding: 12, border: 0, borderRadius: 8, background: online ? '#dc2626' : '#16a34a', color: 'white', fontWeight: 700 }}>{online ? 'Go Offline' : 'Go Online'}</button><button onClick={() => router.push('/courier-setup')} style={{ marginLeft: 10, padding: 12 }}>Edit Vehicle / Setup</button>{activeDelivery && <div style={{ marginTop: 24, padding: 20, background: '#f5f3ff', border: '1px solid #c4b5fd', borderRadius: 12 }}><h2>Active Delivery</h2><p><strong>{activeDelivery.productTitle}</strong> · {activeDelivery.deliveryStatus}</p><p>Pickup: {activeDelivery.pickupLocation || 'Owner location'} ({activeDelivery.ownerName})</p><p>Drop-off: {activeDelivery.dropoffLocation || 'Renter location'} ({activeDelivery.renterName})</p><button onClick={complete} style={{ padding: 12, border: 0, borderRadius: 8, background: '#16a34a', color: 'white', fontWeight: 700 }}>Complete Delivery</button></div>}<div style={{ marginTop: 24, padding: 20, background: 'white', borderRadius: 12 }}><h2>Delivery Jobs</h2><p>New nearby requests will appear when you are online.</p></div></div>;
}
