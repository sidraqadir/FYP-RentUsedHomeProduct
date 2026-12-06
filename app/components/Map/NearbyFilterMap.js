'use client';

import { useEffect, useRef, useState } from 'react';
import { Navigation, Compass, MapPin, Loader2, Layers } from 'lucide-react';

export default function NearbyFilterMap({
  initialLat = 24.8607,
  initialLng = 67.0011,
  initialRadius = 5,
  products = [],
  onFilterChange
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const userMarkerRef = useRef(null);
  const radiusCircleRef = useRef(null);
  const productMarkersRef = useRef([]);

  const [center, setCenter] = useState({ lat: initialLat, lng: initialLng });
  const [selectedRadius, setSelectedRadius] = useState(initialRadius);
  const [locating, setLocating] = useState(false);

  const radiusOptions = [
    { label: '2 km', value: 2 },
    { label: '3 km', value: 3 },
    { label: '4 km', value: 4 },
    { label: '5 km', value: 5 },
    { label: '10 km', value: 10 },
    { label: 'All', value: null }
  ];

  // Initialize Map
  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      if (typeof window === 'undefined' || !mapContainerRef.current) return;
      const L = (await import('leaflet')).default;

      if (!mapInstanceRef.current && isMounted) {
        // User Location Pin
        const userIcon = L.divIcon({
          className: 'user-location-pin',
          html: `
            <div style="
              width: 24px;
              height: 24px;
              background: #0284c7;
              border: 3px solid white;
              border-radius: 50%;
              box-shadow: 0 0 16px rgba(2, 132, 199, 0.7);
              animation: pulse 2s infinite;
            "></div>
          `,
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        });

        const map = L.map(mapContainerRef.current, {
          center: [center.lat, center.lng],
          zoom: selectedRadius ? (selectedRadius <= 3 ? 14 : selectedRadius <= 6 ? 13 : 12) : 12,
          zoomControl: true
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
          maxZoom: 19
        }).addTo(map);

        // Center User Marker
        const userMarker = L.marker([center.lat, center.lng], {
          icon: userIcon,
          draggable: true
        }).addTo(map);

        userMarker.bindTooltip("You are here (drag to move)", { permanent: false, direction: 'top' });

        // Radius circle
        const circle = selectedRadius ? L.circle([center.lat, center.lng], {
          radius: selectedRadius * 1000,
          color: '#9333ea',
          fillColor: '#c084fc',
          fillOpacity: 0.15,
          weight: 2,
          dashArray: '6, 6'
        }).addTo(map) : null;

        userMarker.on('dragend', () => {
          const pos = userMarker.getLatLng();
          const newCoords = { lat: parseFloat(pos.lat.toFixed(6)), lng: parseFloat(pos.lng.toFixed(6)) };
          setCenter(newCoords);
          if (radiusCircleRef.current) {
            radiusCircleRef.current.setLatLng([newCoords.lat, newCoords.lng]);
          }
          if (onFilterChange) {
            onFilterChange({ lat: newCoords.lat, lng: newCoords.lng, radiusKm: selectedRadius });
          }
        });

        map.on('click', (e) => {
          const newCoords = { lat: parseFloat(e.latlng.lat.toFixed(6)), lng: parseFloat(e.latlng.lng.toFixed(6)) };
          userMarker.setLatLng([newCoords.lat, newCoords.lng]);
          setCenter(newCoords);
          if (radiusCircleRef.current) {
            radiusCircleRef.current.setLatLng([newCoords.lat, newCoords.lng]);
          }
          if (onFilterChange) {
            onFilterChange({ lat: newCoords.lat, lng: newCoords.lng, radiusKm: selectedRadius });
          }
        });

        mapInstanceRef.current = map;
        userMarkerRef.current = userMarker;
        radiusCircleRef.current = circle;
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

  // Update Radius Circle & Zoom
  const handleRadiusChange = (radius) => {
    setSelectedRadius(radius);
    if (mapInstanceRef.current) {
      if (radiusCircleRef.current) {
        mapInstanceRef.current.removeLayer(radiusCircleRef.current);
        radiusCircleRef.current = null;
      }

      if (radius) {
        import('leaflet').then(({ default: L }) => {
          const circle = L.circle([center.lat, center.lng], {
            radius: radius * 1000,
            color: '#9333ea',
            fillColor: '#c084fc',
            fillOpacity: 0.15,
            weight: 2,
            dashArray: '6, 6'
          }).addTo(mapInstanceRef.current);
          radiusCircleRef.current = circle;

          // Adjust zoom to fit circle
          mapInstanceRef.current.fitBounds(circle.getBounds(), { padding: [20, 20] });
        });
      }
    }

    if (onFilterChange) {
      onFilterChange({ lat: center.lat, lng: center.lng, radiusKm: radius });
    }
  };

  // Update Product Pins on Map
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    import('leaflet').then(({ default: L }) => {
      // Clear previous product markers
      productMarkersRef.current.forEach(m => mapInstanceRef.current.removeLayer(m));
      productMarkersRef.current = [];

      products.forEach(p => {
        if (!p.latitude || !p.longitude) return;

        const isAvailable = p.status === 'Available';
        const prodIcon = L.divIcon({
          className: 'product-map-pin',
          html: `
            <div style="
              background: ${isAvailable ? '#10b981' : '#64748b'};
              color: white;
              padding: 4px 8px;
              border-radius: 12px;
              font-size: 11px;
              font-weight: 800;
              box-shadow: 0 4px 10px rgba(0,0,0,0.25);
              white-space: nowrap;
              border: 2px solid white;
              display: flex;
              align-items: center;
              gap: 4px;
            ">
              <span>Rs. ${p.pricePerDay}</span>
            </div>
          `,
          iconSize: [60, 24],
          iconAnchor: [30, 12]
        });

        const marker = L.marker([p.latitude, p.longitude], { icon: prodIcon }).addTo(mapInstanceRef.current);

        marker.bindPopup(`
          <div style="font-family: inherit; font-size: 12px;">
            <strong style="display: block; font-size: 13px; margin-bottom: 4px;">${p.title}</strong>
            <div style="color: #64748b; margin-bottom: 4px;">Status: <strong>${p.status}</strong></div>
            <div style="color: #9333ea; font-weight: 700; margin-bottom: 6px;">Rs. ${p.pricePerDay}/day</div>
            ${p.distanceKm !== undefined && p.distanceKm !== null ? `<div style="font-size: 11px; color: #0284c7; font-weight: 600;">📍 ${p.distanceKm} km away</div>` : ''}
            <a href="/product/${p.productId}" style="display: inline-block; margin-top: 6px; color: #7e22ce; font-weight: 700; text-decoration: underline;">View Item &rarr;</a>
          </div>
        `);

        productMarkersRef.current.push(marker);
      });
    });
  }, [products]);

  // Current GPS Location
  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const lat = parseFloat(pos.coords.latitude.toFixed(6));
        const lng = parseFloat(pos.coords.longitude.toFixed(6));
        setCenter({ lat, lng });

        if (mapInstanceRef.current && userMarkerRef.current) {
          mapInstanceRef.current.flyTo([lat, lng], selectedRadius ? (selectedRadius <= 3 ? 14 : 13) : 13, { duration: 1 });
          userMarkerRef.current.setLatLng([lat, lng]);
          if (radiusCircleRef.current) {
            radiusCircleRef.current.setLatLng([lat, lng]);
          }
        }

        if (onFilterChange) {
          onFilterChange({ lat, lng, radiusKm: selectedRadius });
        }
      },
      (err) => {
        setLocating(false);
        alert('Could not retrieve your location. Click anywhere on the map to set your location pin.');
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
        marginBottom: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Compass size={18} color="var(--primary)" />
          <span style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b' }}>
            Nearby Radius Filter
          </span>
        </div>

        <button
          type="button"
          onClick={handleCurrentLocation}
          disabled={locating}
          style={{
            background: '#f0f9ff',
            color: '#0369a1',
            padding: '6px 12px',
            borderRadius: '10px',
            fontSize: '12px',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer',
            border: '1px solid #bae6fd'
          }}
        >
          {locating ? <Loader2 size={13} className="animate-spin" /> : <Navigation size={13} />}
          My Location
        </button>
      </div>

      {/* Radius Chips */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
        {radiusOptions.map(opt => (
          <button
            key={opt.label}
            type="button"
            onClick={() => handleRadiusChange(opt.value)}
            style={{
              padding: '6px 14px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: '700',
              border: selectedRadius === opt.value ? '2px solid #9333ea' : '1px solid #cbd5e1',
              background: selectedRadius === opt.value ? '#9333ea' : 'white',
              color: selectedRadius === opt.value ? 'white' : '#475569',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Map Container */}
      <div style={{
        position: 'relative',
        borderRadius: '16px',
        overflow: 'hidden',
        border: '1px solid #e2e8f0',
        boxShadow: '0 4px 14px rgba(0,0,0,0.05)',
        height: '260px',
        background: '#f8fafc'
      }}>
        <div ref={mapContainerRef} style={{ width: '100%', height: '100%' }} />

        <div style={{
          position: 'absolute',
          bottom: '10px',
          left: '10px',
          right: '10px',
          background: 'rgba(255, 255, 255, 0.92)',
          backdropFilter: 'blur(8px)',
          padding: '6px 12px',
          borderRadius: '10px',
          fontSize: '11px',
          color: '#475569',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 999
        }}>
          <span>
            Radius: <strong>{selectedRadius ? `${selectedRadius} km` : 'No radius filter'}</strong>
          </span>
          <span style={{ color: '#9333ea', fontWeight: '600' }}>
            Tap anywhere on map to change center
          </span>
        </div>
      </div>
    </div>
  );
}
