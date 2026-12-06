'use client';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { PAKISTANI_CITIES } from '@/lib/constants';

export default function CourierSetupPage() {
  return (
    <Suspense fallback={<div style={{ padding: 30, textAlign: 'center' }}>Loading courier setup...</div>}>
      <CourierSetupContent />
    </Suspense>
  );
}

function CourierSetupContent() {
  const router = useRouter();
  const params = useSearchParams();
  const [form, setForm] = useState({ vehicleType: 'Bike', vehiclePlate: '', city: '', phoneNo: '', latitude: '', longitude: '', isOnline: true });
  const [saving, setSaving] = useState(false);
  const useGps = () => navigator.geolocation?.getCurrentPosition(position => setForm(old => ({ ...old, latitude: position.coords.latitude.toFixed(7), longitude: position.coords.longitude.toFixed(7) })), () => alert('Please allow location access or enter a valid location.'));
  const submit = async (event) => { event.preventDefault(); const stored = JSON.parse(localStorage.getItem('user') || '{}'); const id = params.get('userId') || stored.id || stored.userId; if (!id) return router.push('/login'); setSaving(true); try { await api.put(`/Users/${id}/courier-info`, { ...form, latitude: Number(form.latitude), longitude: Number(form.longitude) }); stored.id = Number(id); stored.city = form.city; stored.role = 'Courier'; localStorage.setItem('user', JSON.stringify(stored)); router.push('/courier-dashboard'); } catch (error) { alert(error.message || 'Could not save courier setup.'); } finally { setSaving(false); } };
  return <div style={{ maxWidth: 560, margin: '30px auto', background: 'white', padding: 28, borderRadius: 16 }}><h1>Courier Setup</h1><p>Complete these details before opening your courier dashboard.</p><form onSubmit={submit} style={{ display: 'grid', gap: 12 }}>
    <select value={form.vehicleType} onChange={e => setForm({ ...form, vehicleType: e.target.value })}><option>Bike</option><option>Car</option><option>Van</option><option>Other</option></select>
    <input required placeholder="Vehicle plate" value={form.vehiclePlate} onChange={e => setForm({ ...form, vehiclePlate: e.target.value })} />
    <select required value={form.city} onChange={e => setForm({ ...form, city: e.target.value })}><option value="">Select city</option>{PAKISTANI_CITIES.map(city => <option key={city}>{city}</option>)}</select>
    <input required placeholder="Phone number" value={form.phoneNo} onChange={e => setForm({ ...form, phoneNo: e.target.value })} />
    <button type="button" onClick={useGps}>Use My GPS</button><input required placeholder="Latitude" value={form.latitude} onChange={e => setForm({ ...form, latitude: e.target.value })} /><input required placeholder="Longitude" value={form.longitude} onChange={e => setForm({ ...form, longitude: e.target.value })} />
    <label><input type="checkbox" checked={form.isOnline} onChange={e => setForm({ ...form, isOnline: e.target.checked })} /> Go online after setup</label><button disabled={saving} type="submit">{saving ? 'Saving...' : 'Save & Open Dashboard'}</button>
  </form></div>;
}
