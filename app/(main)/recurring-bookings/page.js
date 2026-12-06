'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function RecurringBookingsPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = async (id) => { setLoading(true); try { setSchedules(await api.get(`/recurring/my/${id}`)); } finally { setLoading(false); } };
  useEffect(() => { const stored = localStorage.getItem('user'); if (!stored) return router.push('/login'); const current = JSON.parse(stored); setUser(current); load(current.id || current.userId); }, []);
  const action = async (path, method = 'post', body = {}) => { try { await api[method](path, body); await load(user.id || user.userId); } catch (error) { alert(error.message); } };
  if (loading) return <p>Loading recurring bookings...</p>;
  return <div style={{ maxWidth: 900 }}><h1>Recurring Bookings Control Center</h1><p style={{ color: '#64748b' }}>Manage your automatic schedules, fallback bookings, and upcoming occurrences.</p>
    {schedules.some(s => s.status !== 'Stopped') && <button onClick={() => action(`/recurring/stop-all/${user.id || user.userId}`, 'put')} style={{ background: '#dc2626', color: 'white', border: 0, borderRadius: 8, padding: 10, fontWeight: 700 }}>Stop ALL Recurring Processes</button>}
    {schedules.map(schedule => <div key={schedule.recurringId} style={{ marginTop: 16, padding: 18, borderRadius: 12, background: 'white', border: '1px solid #e2e8f0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}><strong>Schedule #{schedule.recurringId}</strong><span>{schedule.status}</span></div>
      <p>{schedule.frequency} · starts {new Date(schedule.firstOccurrenceDate).toLocaleString()} · {schedule.durationDays} day(s) · {schedule.totalOccurrences} occurrences</p>
      {schedule.bundleName && <p>Bundle: {schedule.bundleName}</p>}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <select defaultValue={schedule.frequency} onChange={e => action(`/recurring/frequency/${schedule.recurringId}`, 'put', { frequency: e.target.value, dayOfWeek: schedule.dayOfWeek })}><option>SameDay</option><option>Daily</option><option>Weekly</option><option>Monthly</option></select>
        <button onClick={() => action(`/recurring/trigger-next/${schedule.recurringId}`)}>Book Next</button><button onClick={() => action(`/recurring/skip-next/${schedule.recurringId}`)}>Skip Next</button>
        <button onClick={() => action(`/recurring/status/${schedule.recurringId}`, 'put')}>{schedule.status === 'Paused' ? 'Resume' : 'Pause'}</button>
        <button onClick={() => action(`/recurring/cancel/${schedule.recurringId}`, 'put')}>{schedule.status === 'Stopped' ? 'Stopped' : 'Turn Off'}</button>
      </div>
      <div style={{ marginTop: 12, fontSize: 13 }}>{schedule.occurrences?.map(item => <div key={item.occurrenceId}>• {new Date(item.scheduledAt).toLocaleString()} — {item.status}{item.fallbackReason ? ` — ${item.fallbackReason}` : ''}</div>)}</div>
    </div>)}
    {!schedules.length && <p>No recurring bookings yet.</p>}
  </div>;
}
