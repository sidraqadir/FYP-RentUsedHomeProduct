'use client';

import { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation, Crosshair, Loader2 } from 'lucide-react';

export default function LocationPickerMap({
  initialLat = 24.8607,
  initialLng = 67.0011,
  onLocationChange,
  onLocationSelect,
  initialAddress = ''
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);

  const notifyChange = (data) => {
    if (onLocationSelect) onLocationSelect(data);
    if (onLocationChange) onLocationChange(data);
  };

  const [coords, setCoords] = useState({ lat: initialLat, lng: initialLng });
  const [address, setAddress] = useState(initialAddress);
  const [loadingAddress, setLoadingAddress] = useState(false);
  const [locating, setLocating] = useState(false);

  // Initialize Map
  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      if (typeof window === 'undefined' || !mapContainerRef.current) return;
      const L = (await import('leaflet')).default;

      if (!mapInstanceRef.current && isMounted) {
        // Custom SVG Pin Icon to avoid broken Leaflet asset paths in bundler
        const customPinIcon = L.divIcon({
          className: 'custom-map-pin',
          html: `
            <div style="
              width: 38px;
              height: 38px;
              background: #9333ea;
              border: 3px solid white;
              border-radius: 50% 50% 50% 0;
              transform: rotate(-45deg);
              box-shadow: 0 4px 14px rgba(147, 51, 234, 0.45);
              display: flex;
              align-items: center;
              justify-content: center;
            ">
              <div style="
                width: 12px;
                height: 12px;
                background: white;
                border-radius: 50%;
                transform: rotate(45deg);
              "></div>
            </div>
          `,
          iconSize: [38, 38],
          iconAnchor: [19, 38],
          popupAnchor: [0, -38]
        });

        const map = L.map(mapContainerRef.current, {
          center: [coords.lat, coords.lng],
          zoom: 14,
          zoomControl: true
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
          maxZoom: 19
        }).addTo(map);

        const marker = L.marker([coords.lat, coords.lng], {
          draggable: true,
          icon: customPinIcon
        }).addTo(map);

        marker.on('dragend', async () => {
          const newPos = marker.getLatLng();
          const newCoords = { lat: parseFloat(newPos.lat.toFixed(6)), lng: parseFloat(newPos.lng.toFixed(6)) };
          setCoords(newCoords);
          const resolvedAddr = await reverseGeocode(newCoords.lat, newCoords.lng);
          notifyChange({ lat: newCoords.lat, lng: newCoords.lng, address: resolvedAddr });
        });

        map.on('click', async (e) => {
          const newCoords = { lat: parseFloat(e.latlng.lat.toFixed(6)), lng: parseFloat(e.latlng.lng.toFixed(6)) };
          marker.setLatLng([newCoords.lat, newCoords.lng]);
          setCoords(newCoords);
          const resolvedAddr = await reverseGeocode(newCoords.lat, newCoords.lng);
          notifyChange({ lat: newCoords.lat, lng: newCoords.lng, address: resolvedAddr });
        });

        mapInstanceRef.current = map;
        markerRef.current = marker;
      }
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Reverse Geocoding helper using OpenStreetMap Nominatim
  const reverseGeocode = async (lat, lng) => {
    setLoadingAddress(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1`, {
        headers: { 'Accept-Language': 'en' }
      });
      if (res.ok) {
        const data = await res.json();
        const addr = data.address || {};
        const parts = [
          addr.suburb || addr.neighbourhood || addr.road || '',
          addr.city || addr.town || addr.county || 'Karachi',
          addr.state || 'Sindh'
        ].filter(Boolean);
        const resolved = parts.join(', ') || data.display_name?.split(',').slice(0, 3).join(',') || `${lat}, ${lng}`;
        setAddress(resolved);
        return resolved;
      }
    } catch (err) {
      console.warn('Geocoding error:', err);
    } finally {
      setLoadingAddress(false);
    }
    return '';
  };

  // Get User's Current GPS Location
  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        setLocating(false);
        const lat = parseFloat(pos.coords.latitude.toFixed(6));
        const lng = parseFloat(pos.coords.longitude.toFixed(6));
        setCoords({ lat, lng });

        if (mapInstanceRef.current && markerRef.current) {
          mapInstanceRef.current.flyTo([lat, lng], 15, { duration: 1.2 });
          markerRef.current.setLatLng([lat, lng]);
        }

        const resolvedAddr = await reverseGeocode(lat, lng);
        notifyChange({ lat, lng, address: resolvedAddr });
      },
      (err) => {
        setLocating(false);
        alert('Could not retrieve your location. Please ensure location permissions are enabled or click directly on the map.');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  return (
    <div style={{ width: '100%', marginBottom: '20px' }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '10px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <MapPin size={18} color="var(--primary)" />
          <span style={{ fontSize: '13px', fontWeight: '700', color: '#1e293b' }}>
            Pin Product Location on Map
          </span>
        </div>

        <button
          type="button"
          onClick={handleCurrentLocation}
          disabled={locating}
          style={{
            background: '#f3e8ff',
            color: '#7e22ce',
            padding: '6px 12px',
            borderRadius: '10px',
            fontSize: '12px',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer',
            border: '1px solid #d8b4fe'
          }}
        >
          {locating ? <Loader2 size={13} className="animate-spin" /> : <Navigation size={13} />}
          Use Current Location
        </button>
      </div>

      <div style={{
        position: 'relative',
        borderRadius: '16px',
        overflow: 'hidden',
        border: '1px solid #e2e8f0',
        boxShadow: '0 4px 12px rgba(0,0,0,0.04)',
        height: '240px',
        background: '#f8fafc'
      }}>
        <div ref={mapContainerRef} style={{ width: '100%', height: '100%' }} />

        <div style={{
          position: 'absolute',
          bottom: '10px',
          left: '10px',
          right: '10px',
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(8px)',
          padding: '8px 12px',
          borderRadius: '10px',
          fontSize: '11px',
          color: '#334155',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 999,
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
        }}>
          <div>
            <strong>Lat:</strong> {coords.lat} | <strong>Lng:</strong> {coords.lng}
            {address && <span style={{ marginLeft: '8px', color: '#64748b' }}>• {address}</span>}
          </div>
          <span style={{ fontSize: '10px', color: '#9333ea', fontWeight: '600' }}>
            Drag pin or tap map to adjust
          </span>
        </div>
      </div>
    </div>
  );
}
