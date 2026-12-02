import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

// Fix default Leaflet icon URLs in Vite bundles
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
});

/**
 * Reusable Leaflet Map component supporting:
 * - mode="listings": renders price pills for an array of listings with rich popups
 * - mode="pin": renders a single location pin for ListingDetail
 * - mode="picker": interactive click/drag pin selector for CreateListing
 */
export default function LeafletMap({
  mode = 'listings',
  listings = [],
  center = [30, 10],
  zoom = 2,
  selectedPosition = null,
  onSelectListing,
  onPickPosition,
  className = 'w-full h-[520px] rounded-2xl overflow-hidden border border-neutral-200'
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      scrollWheelZoom: mode !== 'pin'
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    if (mode === 'picker') {
      map.on('click', (e) => {
        if (onPickPosition) {
          onPickPosition({
            latitude: Number(e.latlng.lat.toFixed(5)),
            longitude: Number(e.latlng.lng.toFixed(5))
          });
        }
      });
    }

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Update markers & bounds whenever mode/listings/position change
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    if (mode === 'listings') {
      const valid = listings.filter(
        (l) => l.location && typeof l.location.latitude === 'number' && typeof l.location.longitude === 'number'
      );

      if (valid.length === 0) return;

      const bounds = [];
      valid.forEach((listing) => {
        const lat = listing.location.latitude;
        const lng = listing.location.longitude;
        bounds.push([lat, lng]);

        const pillIcon = L.divIcon({
          className: 'travelnest-price-marker',
          html: `<div class="price-pill">$${listing.pricePerNight}</div>`,
          iconSize: [64, 30],
          iconAnchor: [32, 15]
        });

        const marker = L.marker([lat, lng], { icon: pillIcon });

        const img =
          listing.images?.[0] ||
          'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=600&q=80';
        const locLabel = [listing.location.city, listing.location.country].filter(Boolean).join(', ');
        const ratingStr = listing.ratingAverage > 0 ? listing.ratingAverage.toFixed(1) : 'New';

        const popupEl = document.createElement('div');
        popupEl.className = 'cursor-pointer bg-white';
        popupEl.innerHTML = `
          <div style="width:250px;font-family:'Plus Jakarta Sans',sans-serif;">
            <img src="${img}" alt="${listing.title.replace(/"/g, '&quot;')}" style="width:100%;height:140px;object-fit:cover;display:block;" />
            <div style="padding:12px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <span style="font-size:12px;color:#717171;font-weight:500;">${locLabel}</span>
                <span style="font-size:12px;font-weight:700;color:#222;">★ ${ratingStr}</span>
              </div>
              <div style="font-size:14px;font-weight:700;color:#222;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                ${listing.title}
              </div>
              <div style="margin-top:6px;display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:14px;font-weight:700;color:#222;">$${listing.pricePerNight} <span style="font-weight:400;color:#717171;font-size:12px;">/ night</span></span>
                <span style="font-size:12px;font-weight:600;color:#FF385C;">View stay →</span>
              </div>
            </div>
          </div>
        `;
        popupEl.addEventListener('click', () => {
          if (onSelectListing) onSelectListing(listing._id);
        });

        marker.bindPopup(popupEl, { maxWidth: 260, closeButton: true });
        marker.addTo(group);
      });

      if (bounds.length === 1) {
        map.setView(bounds[0], 11);
      } else if (bounds.length > 1) {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 12 });
      }
    } else if (mode === 'pin' && selectedPosition) {
      const { latitude, longitude } = selectedPosition;
      const pinIcon = L.divIcon({
        className: 'travelnest-price-marker',
        html: `<div style="width:42px;height:42px;border-radius:9999px;background:#FF385C;color:white;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 16px rgba(255,56,92,0.45);border:3px solid white;font-size:18px;">🏠</div>`,
        iconSize: [42, 42],
        iconAnchor: [21, 21]
      });

      L.circle([latitude, longitude], {
        radius: 650,
        color: '#FF385C',
        fillColor: '#FF385C',
        fillOpacity: 0.14,
        weight: 1.5
      }).addTo(group);

      L.marker([latitude, longitude], { icon: pinIcon }).addTo(group);
      map.setView([latitude, longitude], 13);
    } else if (mode === 'picker') {
      const lat = selectedPosition?.latitude ?? center[0];
      const lng = selectedPosition?.longitude ?? center[1];
      const marker = L.marker([lat, lng], { draggable: true }).addTo(group);
      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        if (onPickPosition) {
          onPickPosition({
            latitude: Number(pos.lat.toFixed(5)),
            longitude: Number(pos.lng.toFixed(5))
          });
        }
      });
      map.setView([lat, lng], map.getZoom() < 5 ? 6 : map.getZoom());
    }
  }, [mode, listings, selectedPosition?.latitude, selectedPosition?.longitude]);

  return <div ref={containerRef} className={className} />;
}
