import L from 'leaflet';
import { Marker, Popup, useMapEvents } from 'react-leaflet';
import { categories } from '@/utils/campusMap';

function iconWidth(label, active) {
  const length = Array.from(label).length;
  return Math.max(active ? 34 : 28, Math.min(160, length * (active ? 10 : 8) + 12));
}

function createCampusIcon(place, active, count) {
  const colors = categories[place.category] || categories.other;
  const width = iconWidth(place.short, active);
  const height = active ? 34 : 28;
  const marker = document.createElement('div');
  const label = document.createElement('span');
  label.textContent = place.short;
  label.className = 'truncate';
  marker.append(label);
  marker.style.cssText = `
    display:flex;align-items:center;justify-content:center;
    width:100%;height:100%;border-radius:9999px;
    background:${active ? '#3b82f6' : colors.bg};
    color:#fff;font-weight:700;font-size:${active ? 12 : 10}px;
    border:2px solid ${active ? '#fff' : colors.border};
    box-shadow:0 2px 8px rgba(0,0,0,0.45);white-space:nowrap;
  `;
  if (/\p{Extended_Pictographic}/u.test(place.short)) marker.style.fontSize = '15px';
  if (count > 1) {
    const badge = document.createElement('span');
    badge.textContent = count;
    badge.className = 'absolute -top-2 -right-2 rounded-full bg-slate-100 px-1 text-[10px] text-slate-900';
    marker.append(badge);
  }
  return L.divIcon({
    className: 'campus-marker',
    html: marker,
    iconSize: [width, height],
    iconAnchor: [width / 2, height / 2],
  });
}

// Об’єднуємо лише мітки, які перекриваються на поточному масштабі.
// Координати для навігації завжди належать обраній локації.
export function groupPlaces(places, zoom, selected) {
  const groups = [];
  const ordered = selected ? [selected, ...places.filter((p) => p !== selected)] : places;
  const byLocation = new Map();
  for (const place of ordered) {
    const key = `${place.lat},${place.lng}`;
    if (!byLocation.has(key)) byLocation.set(key, []);
    byLocation.get(key).push(place);
  }

  for (const location of byLocation.values()) {
    const [place] = location;
    const point = L.CRS.EPSG3857.latLngToPoint(L.latLng(place.lat, place.lng), zoom);
    const width = iconWidth(place.short, place === selected);
    const match = groups.find((g) =>
      Math.abs(g.point.y - point.y) < 31 && Math.abs(g.point.x - point.x) < (g.width + width) / 2 + 3
    );
    if (match) match.places.push(...location);
    else groups.push({ point, width, places: location });
  }
  return groups;
}

export function PlaceMarkers({ groups, selected, onZoom, onSelect, onDelete }) {
  useMapEvents({ zoomend: (event) => onZoom(event.target.getZoom()) });
  return groups.map(({ places }) => {
    const [place, ...others] = places;
    const active = place === selected;
    return (
      <Marker
        key={place.id}
        title={place.name}
        position={[place.lat, place.lng]}
        icon={createCampusIcon(place, active, places.length)}
        zIndexOffset={active ? 1000 : 0}
        eventHandlers={{ click: () => onSelect(place) }}
      >
        <Popup maxWidth={210} autoPanPaddingTopLeft={[10, 105]}>
          <div className="text-slate-900 space-y-1 min-w-[150px]">
            <div className="font-semibold">{place.name}</div>
            <div className="text-xs">{place.customCategoryLabel || categories[place.category]?.label}</div>
            <div className="text-xs text-slate-700">{place.address}</div>
            {place.description && <div className="text-xs">{place.description}</div>}
            {!!others.length && (
              <div className="max-h-28 overflow-y-auto border-t border-slate-200">
                {others.map((other) => (
                  <button key={other.id} className="block py-1 text-left text-xs text-blue-700" onClick={() => onSelect(other)}>
                    {other.name}
                  </button>
                ))}
              </div>
            )}
            {onDelete && place.isCustom && (
              <button onClick={() => onDelete(place)}
                className="mt-1.5 w-full py-1 px-2 rounded bg-red-600 hover:bg-red-700 text-white text-[11px] font-medium">
                🗑 Видалити мітку
              </button>
            )}
          </div>
        </Popup>
      </Marker>
    );
  });
}
