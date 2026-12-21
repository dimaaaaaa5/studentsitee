import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { CAMPUSES, PAIR_TIMES } from '../data/campuses';
import { supabase } from '../lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import 'leaflet/dist/leaflet.css';

const LVIV_BOUNDS = [
  [49.76, 23.88],
  [49.90, 24.16],
];

const MAP_LAYERS = {
  osm: {
    name: 'Вулиці',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    className: '',
  },
  satellite: {
    name: 'Супутник',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri',
    className: '',
  },
  topo: {
    name: 'Рельєф',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenTopoMap &copy; OpenStreetMap',
    className: '',
  },
  dark: {
    name: 'Темна',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    className: 'dark-osm-tiles',
  },
};

const CATEGORY_FILTERS = [
  { key: 'all', label: 'Усе' },
  { key: 'campus', label: 'Корпуси' },
  { key: 'other', label: 'Студлайф' },
];

const CATEGORY_COLORS = {
  campus: { bg: '#1e293b', border: '#60a5fa' },
  sport: { bg: '#065f46', border: '#34d399' },
  food: { bg: '#92400e', border: '#fbbf24' },
  hub: { bg: '#4c1d95', border: '#a78bfa' },
  club: { bg: '#831843', border: '#f472b6' },
  dorm: { bg: '#164e63', border: '#22d3ee' },
  print: { bg: '#3f3f46', border: '#a1a1aa' },
  shelter: { bg: '#7f1d1d', border: '#f87171' },
  other: { bg: '#334155', border: '#cbd5e1' },
};

const createCampusIcon = (short, isActive, category = 'campus') => {
  const colors = CATEGORY_COLORS[category] || CATEGORY_COLORS.other;
  return L.divIcon({
    className: '',
    html: `<div style="
      display:flex;align-items:center;justify-content:center;
      min-width:${isActive ? 34 : 28}px;height:${isActive ? 34 : 28}px;
      padding:0 6px;border-radius:9999px;
      background:${isActive ? '#3b82f6' : colors.bg};
      color:#fff;font-weight:700;font-size:${isActive ? 12 : 10}px;
      border:2px solid ${isActive ? '#fff' : colors.border};
      box-shadow:0 2px 8px rgba(0,0,0,0.45);
      white-space:nowrap;
    ">${short}</div>`,
    iconSize: [isActive ? 34 : 28, isActive ? 34 : 28],
    iconAnchor: [isActive ? 17 : 14, isActive ? 17 : 14],
  });
};

const userIcon = L.divIcon({
  className: '',
  html: `<div style="
    width:16px;height:16px;border-radius:9999px;
    background:#10b981;border:3px solid #fff;
    box-shadow:0 0 0 6px rgba(16,185,129,0.28);
  "></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

const stairsIcon = L.divIcon({
  className: '',
  html: `<div style="
    width:28px;height:28px;border-radius:9999px;
    background:#f97316;border:2px solid #fff;
    display:flex;align-items:center;justify-content:center;
    box-shadow:0 2px 10px rgba(0,0,0,0.55);
  ">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="10" cy="5" r="1.8" fill="white" stroke="none"/>
      <path d="M9 10l2-2 2.5 2"/>
      <path d="M11 8v4l-2 3"/>
      <path d="M3 20h5v-4h5v-4h5V8h3"/>
    </svg>
  </div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

function getDistanceMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function ChangeView({ center }) {
  const map = useMap();
  useEffect(() => {
    setTimeout(() => {
      map.invalidateSize();
    }, 100);
    if (center) map.setView(center, 16, { animate: false });
  }, [center, map]);
  return null;
}

function AdminMapClick({ isAdmin, onRightClick }) {
  useMapEvents({
    contextmenu(e) {
      if (!isAdmin) return;
      e.originalEvent.preventDefault();
      onRightClick({
        lat: Number(e.latlng.lat.toFixed(6)),
        lng: Number(e.latlng.lng.toFixed(6)),
      });
    },
  });
  return null;
}

export default function CampusMap() {
  // Додавати й видаляти точки може лише адміністрація (база теж це перевіряє).
  const { user } = useAuth();
  const isAdmin = Boolean(user?.isStaff);

  const [customPlaces, setCustomPlaces] = useState([]);

  const [deletedIds, setDeletedIds] = useState(() => {
    const saved = localStorage.getItem('lp-deleted-places');
    return saved ? JSON.parse(saved) : [];
  });

  const [draftPin, setDraftPin] = useState(null);
  const [draftForm, setDraftForm] = useState({
    name: '',
    short: '★',
    address: '',
    category: 'hub',
    customCategoryLabel: '',
  });

  const allPlaces = [...CAMPUSES, ...customPlaces].filter((p) => !deletedIds.includes(p.id));

  const [selectedCampus, setSelectedCampus] = useState(allPlaces[0] || CAMPUSES[0]);
  const [layerKey, setLayerKey] = useState('osm');
  const [activeCategory, setActiveCategory] = useState('all');
  const [userPos, setUserPos] = useState(null);
  const [routeMode, setRouteMode] = useState('foot');
  const [routeCoords, setRouteCoords] = useState([]);
  const [walkTailCoords, setWalkTailCoords] = useState([]);
  const [routeInfo, setRouteInfo] = useState(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeStairsMarkers, setRouteStairsMarkers] = useState([]);

  const [schedule, setSchedule] = useState(() => {
    const saved = localStorage.getItem('lp-user-schedule');
    return saved
      ? JSON.parse(saved)
      : [{ id: 1, pairNum: 2, subject: 'Вища математика', campusId: 'c4', room: '205' }];
  });
  const [newPair, setNewPair] = useState({ pairNum: 1, subject: '', campusId: 'main', room: '' });

  const onlyCampuses = allPlaces.filter((item) => (item.category || 'campus') === 'campus');

  const filteredPlaces = allPlaces.filter((item) => {
    const cat = item.category || 'campus';
    if (activeCategory === 'all') return true;
    if (activeCategory === 'campus') return cat === 'campus';
    return cat !== 'campus';
  });

  // Завантаження міток із Supabase
  useEffect(() => {
    async function loadPlaces() {
      const { data, error } = await supabase
        .from('campus_places')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Помилка завантаження міток:', error);
        return;
      }

      if (data) {
        const formatted = data.map((row) => ({
          id: row.id,
          short: row.short,
          name: row.name,
          address: row.address,
          lat: row.lat,
          lng: row.lng,
          category: row.category,
          customCategoryLabel: row.custom_category_label || '',
          nearestStop: row.nearest_stop || 'Див. на карті',
          routes: Array.isArray(row.routes) ? row.routes : [],
          isCustom: true,
        }));
        setCustomPlaces(formatted);
      }
    }

    loadPlaces();
  }, []);

  useEffect(() => {
    localStorage.setItem('lp-deleted-places', JSON.stringify(deletedIds));
  }, [deletedIds]);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserPos([pos.coords.latitude, pos.coords.longitude]),
        () => {}
      );
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('lp-user-schedule', JSON.stringify(schedule));
  }, [schedule]);

  const handleRightClick = async (coords) => {
    setDraftPin(coords);
    setDraftForm((prev) => ({ ...prev, address: 'Визначаємо адресу…' }));

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.lat}&lon=${coords.lng}&accept-language=uk`
      );
      const data = await res.json();
      const road = data.address?.road || data.address?.pedestrian || '';
      const house = data.address?.house_number || '';
      const autoAddress = road
        ? `${road}${house ? `, ${house}` : ''}`
        : data.display_name?.split(',').slice(0, 2).join(', ') || 'Львів';

      setDraftForm((prev) => ({ ...prev, address: autoAddress }));
    } catch {
      setDraftForm((prev) => ({ ...prev, address: '' }));
    }
  };

  // Збереження нової мітки в Supabase
  const handleSavePin = async (e) => {
    e.preventDefault();
    if (!draftForm.name.trim() || !draftPin) return;

    const newId = `custom-${Date.now()}`;
    const customLabel =
      draftForm.category === 'other' ? draftForm.customCategoryLabel.trim() || 'Інше' : '';

    const dbRow = {
      id: newId,
      short: draftForm.short.trim() || '★',
      name: draftForm.name.trim(),
      address: draftForm.address.trim() || 'Львів',
      lat: draftPin.lat,
      lng: draftPin.lng,
      category: draftForm.category,
      custom_category_label: customLabel,
      nearest_stop: 'Див. на карті',
      routes: [],
    };

    const { error } = await supabase.from('campus_places').insert([dbRow]);

    if (error) {
      console.error('Помилка збереження мітки:', error);
      alert(`Не вдалося зберегти мітку: ${error.message}`);
      return;
    }

    const newPlace = {
      id: dbRow.id,
      short: dbRow.short,
      name: dbRow.name,
      address: dbRow.address,
      lat: dbRow.lat,
      lng: dbRow.lng,
      category: dbRow.category,
      customCategoryLabel: customLabel,
      nearestStop: dbRow.nearest_stop,
      routes: [],
      isCustom: true,
    };

    setCustomPlaces((prev) => [...prev, newPlace]);
    setSelectedCampus(newPlace);
    setDraftPin(null);
    setDraftForm({
      name: '',
      short: '★',
      address: '',
      category: 'hub',
      customCategoryLabel: '',
    });
  };

  // Видалення мітки з Supabase
  const handleDeletePin = async (place) => {
    if (place.isCustom) {
      const { error } = await supabase
        .from('campus_places')
        .delete()
        .eq('id', place.id);

      if (error) {
        console.error('Помилка видалення мітки:', error);
        alert(`Не вдалося видалити мітку: ${error.message}`);
        return;
      }

      setCustomPlaces((prev) => prev.filter((item) => item.id !== place.id));
    } else {
      setDeletedIds((prev) => [...prev, place.id]);
    }

    const remaining = allPlaces.filter((item) => item.id !== place.id);
    if (remaining.length > 0) {
      setSelectedCampus(remaining[0]);
    }
    setRouteCoords([]);
    setWalkTailCoords([]);
    setRouteStairsMarkers([]);
    setRouteInfo(null);
  };

  const fetchStairsOnRouteOnly = async (routePts) => {
    if (!routePts || routePts.length < 2) return [];

    const lats = routePts.map((c) => c[0]);
    const lngs = routePts.map((c) => c[1]);
    const minLat = Math.min(...lats) - 0.0004;
    const maxLat = Math.max(...lats) + 0.0004;
    const minLng = Math.min(...lngs) - 0.0004;
    const maxLng = Math.max(...lngs) + 0.0004;

    try {
      const query = `[out:json][timeout:8];way["highway"="steps"](${minLat},${minLng},${maxLat},${maxLng});out geom;`;
      const res = await fetch(
        `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`
      );
      const data = await res.json();
      if (!data.elements) return [];

      const onRoute = [];
      for (const el of data.elements) {
        if (!el.geometry || el.geometry.length === 0) continue;
        const mid = el.geometry[Math.floor(el.geometry.length / 2)];

        const isOnRoute = routePts.some(
          ([rLat, rLng]) => getDistanceMeters(mid.lat, mid.lon, rLat, rLng) <= 12
        );

        if (isOnRoute) {
          onRoute.push({
            id: el.id,
            position: [mid.lat, mid.lon],
          });
        }
      }
      return onRoute;
    } catch {
      return [];
    }
  };

  const buildRoute = async (mode = routeMode) => {
    setRouteMode(mode);

    const isInLviv =
      userPos &&
      userPos[0] >= LVIV_BOUNDS[0][0] &&
      userPos[0] <= LVIV_BOUNDS[1][0] &&
      userPos[1] >= LVIV_BOUNDS[0][1] &&
      userPos[1] <= LVIV_BOUNDS[1][1];

    const start = isInLviv ? userPos : [CAMPUSES[0].lat, CAMPUSES[0].lng];
    const end = [selectedCampus.lat, selectedCampus.lng];

    if (start[0] === end[0] && start[1] === end[1]) {
      setRouteCoords([]);
      setWalkTailCoords([]);
      setRouteStairsMarkers([]);
      setRouteInfo({ text: 'Ви вже біля обраної локації' });
      return;
    }

    setRouteLoading(true);
    try {
      let url = '';
      if (mode === 'foot') {
        url = `https://routing.openstreetmap.de/routed-foot/route/v1/foot/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`;
      } else if (mode === 'bike') {
        url = `https://routing.openstreetmap.de/routed-bike/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`;
      } else {
        url = `https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`;
      }

      const res = await fetch(url);
      const data = await res.json();

      if (data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        const coords = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
        setRouteCoords(coords);

        const lastPt = coords[coords.length - 1];
        const gap = getDistanceMeters(lastPt[0], lastPt[1], end[0], end[1]);
        if (gap > 5) {
          setWalkTailCoords([lastPt, end]);
        } else {
          setWalkTailCoords([]);
        }

        const distM = route.distance;
        const distText = distM >= 1000 ? `${(distM / 1000).toFixed(2)} км` : `${Math.round(distM)} м`;
        const min = Math.max(1, Math.round(route.duration / 60));

        const stairsOnRoute = await fetchStairsOnRouteOnly(coords);
        setRouteStairsMarkers(stairsOnRoute);

        let obstacleNote = '';
        if (stairsOnRoute.length > 0) {
          if (mode === 'foot') {
            obstacleNote = `На вашому маршруті є сходи (${stairsOnRoute.length}) — позначені помаранчевим значком.`;
          } else if (mode === 'bike') {
            obstacleNote = `На вашому маршруті є сходи (${stairsOnRoute.length}) — велосипед доведеться нести або об’їжджати.`;
          } else {
            obstacleNote = `Увага: біля маршруту є сходи (${stairsOnRoute.length}) — авто туди не проїде.`;
          }
        }

        setRouteInfo({ distText, min, mode, obstacleNote });
      } else {
        setRouteCoords([]);
        setWalkTailCoords([]);
        setRouteStairsMarkers([]);
        setRouteInfo({ text: 'Не вдалося прокласти маршрут цим транспортом' });
      }
    } catch {
      setRouteStairsMarkers([]);
      setRouteInfo({ text: 'Не вдалося побудувати маршрут' });
    } finally {
      setRouteLoading(false);
    }
  };

  const openGoogleRoute = (mode) => {
    const origin = userPos ? `&origin=${userPos[0]},${userPos[1]}` : '';
    const url = `https://www.google.com/maps/dir/?api=1${origin}&destination=${selectedCampus.lat},${selectedCampus.lng}&travelmode=${mode}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const addPair = (e) => {
    e.preventDefault();
    if (!newPair.subject.trim()) return;
    setSchedule((prev) => [...prev, { ...newPair, id: Date.now() }]);
    setNewPair({ pairNum: 1, subject: '', campusId: 'main', room: '' });
  };

  const removePair = (id) => {
    setSchedule((prev) => prev.filter((item) => item.id !== id));
  };

  const activeLayer = MAP_LAYERS[layerKey];
  const routeColor = routeMode === 'foot' ? '#10b981' : routeMode === 'bike' ? '#f59e0b' : '#3b82f6';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 p-4 h-[calc(100vh-80px)] text-white">
      <style>{`
        .dark-osm-tiles {
          filter: invert(92%) hue-rotate(180deg) brightness(95%) contrast(90%);
        }
      `}</style>

      {/* Ліва частина: Карта */}
      <div className="lg:col-span-2 rounded-2xl overflow-hidden border border-slate-700/60 relative min-h-[420px]">
        <div className="absolute top-3 left-14 z-[1000] flex gap-1 bg-slate-900/90 backdrop-blur p-1 rounded-xl border border-slate-700">
          {CATEGORY_FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setActiveCategory(f.key)}
              className={`px-2.5 py-1 text-xs rounded-lg font-medium transition ${
                activeCategory === f.key
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="absolute top-3 right-3 z-[1000] flex gap-1 bg-slate-900/90 backdrop-blur p-1 rounded-xl border border-slate-700">
          {Object.entries(MAP_LAYERS).map(([key, layer]) => (
            <button
              key={key}
              onClick={() => setLayerKey(key)}
              className={`px-2.5 py-1 text-xs rounded-lg font-medium transition ${
                layerKey === key
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {layer.name}
            </button>
          ))}
        </div>

        <MapContainer
          center={[selectedCampus.lat, selectedCampus.lng]}
          zoom={16}
          minZoom={12}
          maxBounds={LVIV_BOUNDS}
          maxBoundsViscosity={1.0}
          className="w-full h-full z-0"
        >
          <TileLayer
            key={layerKey}
            url={activeLayer.url}
            attribution={activeLayer.attribution}
            className={activeLayer.className}
          />
          <ChangeView center={[selectedCampus.lat, selectedCampus.lng]} />
          <AdminMapClick isAdmin={isAdmin} onRightClick={handleRightClick} />

          {filteredPlaces.map((campus) => (
            <Marker
              key={campus.id}
              position={[campus.lat, campus.lng]}
              icon={createCampusIcon(campus.short, selectedCampus.id === campus.id, campus.category || 'campus')}
              eventHandlers={{
                click: () => {
                  setSelectedCampus(campus);
                  setRouteCoords([]);
                  setWalkTailCoords([]);
                  setRouteStairsMarkers([]);
                  setRouteInfo(null);
                },
              }}
            >
              <Popup>
                <div className="text-slate-900 space-y-1 min-w-[150px]">
                  <div className="font-semibold">{campus.name}</div>
                  {campus.customCategoryLabel && (
                    <div className="text-[11px] text-slate-600 font-medium">
                      {campus.customCategoryLabel}
                    </div>
                  )}
                  <div className="text-xs text-slate-700">{campus.address}</div>
                  {isAdmin && (
                    <button
                      onClick={() => handleDeletePin(campus)}
                      className="mt-1.5 w-full py-1 px-2 rounded bg-red-600 hover:bg-red-700 text-white text-[11px] font-medium transition"
                    >
                      🗑 Видалити мітку
                    </button>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}

          {userPos && (
            <Marker position={userPos} icon={userIcon}>
              <Popup>Ви тут</Popup>
            </Marker>
          )}

          {routeCoords.length > 0 && (
            <Polyline
              positions={routeCoords}
              pathOptions={{ color: routeColor, weight: 5, opacity: 0.92 }}
            />
          )}

          {walkTailCoords.length === 2 && (
            <Polyline
              positions={walkTailCoords}
              pathOptions={{ color: routeColor, weight: 4, dashArray: '6, 8', opacity: 0.9 }}
            />
          )}

          {routeStairsMarkers.map((st) => (
            <Marker key={st.id} position={st.position} icon={stairsIcon}>
              <Popup>
                <div className="text-slate-900 text-xs font-medium">
                  Сходи на вашому маршруті.<br />
                  Пішки пройти можна, авто не проїде.
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Права панель */}
      <div className="flex flex-col gap-4 overflow-y-auto pr-1">
        <div className="rounded-2xl bg-[#161b22] p-4 border border-slate-700/60">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold">{selectedCampus.name}</h2>
              {selectedCampus.customCategoryLabel && (
                <span className="inline-block mb-1 px-2 py-0.5 text-[10px] rounded bg-slate-700 text-slate-200">
                  {selectedCampus.customCategoryLabel}
                </span>
              )}
              <p className="text-sm text-slate-400 mb-3">{selectedCampus.address}</p>
            </div>
            <select
              value={selectedCampus.id}
              onChange={(e) => {
                const c = allPlaces.find((item) => item.id === e.target.value);
                if (c) {
                  setSelectedCampus(c);
                  setRouteCoords([]);
                  setWalkTailCoords([]);
                  setRouteStairsMarkers([]);
                  setRouteInfo(null);
                }
              }}
              className="px-2 py-1 text-xs rounded-lg bg-slate-900 border border-slate-700 text-slate-200 max-w-[110px]"
            >
              {filteredPlaces.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.short}
                </option>
              ))}
            </select>
          </div>

          {isAdmin && (
            <div className="flex gap-2 mb-3">
              <button
                onClick={() => handleDeletePin(selectedCampus)}
                className="flex-1 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 text-xs font-medium transition"
              >
                🗑 Видалити мітку
              </button>
              {deletedIds.length > 0 && (
                <button
                  onClick={() => setDeletedIds([])}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-600 text-xs transition"
                  title="Відновити приховані стандартні корпуси"
                >
                  ↺ Відновити ({deletedIds.length})
                </button>
              )}
            </div>
          )}

          <div className="mb-3">
            <span className="text-xs uppercase tracking-wider text-slate-400 block mb-2">
              Як доїхати (зуп. {selectedCampus.nearestStop}):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(selectedCampus.routes || []).length > 0 ? (
                selectedCampus.routes.map((route) => (
                  <span
                    key={route}
                    className="px-2 py-1 text-xs rounded-md bg-blue-500/20 text-blue-300 border border-blue-500/30"
                  >
                    {route}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">Маршрути не вказані</span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-2">
            <button
              onClick={() => buildRoute('foot')}
              className={`py-1.5 text-xs rounded-lg border transition ${
                routeMode === 'foot' && routeCoords.length > 0
                  ? 'bg-emerald-600/30 text-emerald-300 border-emerald-500/60'
                  : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200'
              }`}
            >
              🚶 Пішки
            </button>
            <button
              onClick={() => buildRoute('bike')}
              className={`py-1.5 text-xs rounded-lg border transition ${
                routeMode === 'bike' && routeCoords.length > 0
                  ? 'bg-amber-600/30 text-amber-300 border-amber-500/60'
                  : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200'
              }`}
            >
              🚲 Вело
            </button>
            <button
              onClick={() => buildRoute('car')}
              className={`py-1.5 text-xs rounded-lg border transition ${
                routeMode === 'car' && routeCoords.length > 0
                  ? 'bg-blue-600/30 text-blue-300 border-blue-500/60'
                  : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200'
              }`}
            >
              🚗 Авто
            </button>
          </div>

          {routeLoading && (
            <div className="text-xs text-slate-400 mb-2">Будуємо маршрут…</div>
          )}
          {routeInfo && !routeLoading && (
            <div className="mb-2 space-y-1.5">
              <div className="px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-xs flex items-center justify-between">
                {routeInfo.text ? (
                  <span>{routeInfo.text}</span>
                ) : (
                  <>
                    <span>
                      Відстань: <strong>{routeInfo.distText}</strong> • ~<strong>{routeInfo.min} хв</strong>
                    </span>
                    <button
                      onClick={() =>
                        openGoogleRoute(
                          routeInfo.mode === 'car'
                            ? 'driving'
                            : routeInfo.mode === 'bike'
                            ? 'bicycling'
                            : 'walking'
                        )
                      }
                      className="text-blue-400 hover:underline"
                    >
                      Google Maps →
                    </button>
                  </>
                )}
              </div>

              {routeInfo.obstacleNote && (
                <div className="px-3 py-2 rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-200 text-xs">
                  {routeInfo.obstacleNote}
                </div>
              )}
            </div>
          )}

          <a
            href="https://www.eway.in.ua/ua/cities/lviv"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 text-sm font-medium transition"
          >
            🚌 Рух транспорту в реальному часі (EasyWay)
          </a>
        </div>

        {/* Власний розклад */}
        <div className="rounded-2xl bg-[#161b22] p-4 border border-slate-700/60 flex-1">
          <h3 className="text-base font-semibold mb-3">Мій розклад на сьогодні</h3>

          <div className="space-y-2 mb-4">
            {schedule.map((item) => {
              const pair = PAIR_TIMES.find((p) => p.num === Number(item.pairNum));
              const campus = onlyCampuses.find((c) => c.id === item.campusId) || onlyCampuses[0];
              if (!campus) return null;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    setSelectedCampus(campus);
                    setRouteCoords([]);
                    setWalkTailCoords([]);
                    setRouteStairsMarkers([]);
                    setRouteInfo(null);
                  }}
                  className="p-2.5 rounded-xl bg-slate-800/70 hover:bg-slate-800 border border-slate-700/60 cursor-pointer flex justify-between items-center transition"
                >
                  <div>
                    <div className="text-xs text-blue-400 font-medium">
                      {pair?.num} пара • {pair?.start}–{pair?.end}
                    </div>
                    <div className="text-sm font-medium">{item.subject}</div>
                    <div className="text-xs text-slate-400">
                      {campus.name} {item.room ? `• ауд. ${item.room}` : ''}
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removePair(item.id);
                    }}
                    className="text-slate-500 hover:text-red-400 text-xs px-2 py-1"
                  >
                    ✕
                  </button>
                </div>
              );
            })}
          </div>

          <form onSubmit={addPair} className="space-y-2 border-t border-slate-700/60 pt-3">
            <input
              type="text"
              placeholder="Назва предмета"
              value={newPair.subject}
              onChange={(e) => setNewPair({ ...newPair, subject: e.target.value })}
              className="w-full px-3 py-1.5 text-sm rounded-lg bg-slate-900 border border-slate-700 focus:outline-none focus:border-blue-500"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newPair.pairNum}
                onChange={(e) => setNewPair({ ...newPair, pairNum: Number(e.target.value) })}
                className="px-2 py-1.5 text-xs rounded-lg bg-slate-900 border border-slate-700"
              >
                {PAIR_TIMES.map((p) => (
                  <option key={p.num} value={p.num}>
                    {p.num} пара ({p.start})
                  </option>
                ))}
              </select>
              <select
                value={newPair.campusId}
                onChange={(e) => setNewPair({ ...newPair, campusId: e.target.value })}
                className="px-2 py-1.5 text-xs rounded-lg bg-slate-900 border border-slate-700"
              >
                {onlyCampuses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="text"
              placeholder="Аудиторія (необов'язково)"
              value={newPair.room}
              onChange={(e) => setNewPair({ ...newPair, room: e.target.value })}
              className="w-full px-3 py-1.5 text-sm rounded-lg bg-slate-900 border border-slate-700"
            />
            <button
              type="submit"
              className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium transition"
            >
              + Додати пару
            </button>
          </form>
        </div>
      </div>

      {/* Модальне вікно додавання мітки для адміна */}
      {isAdmin && draftPin && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <form
            onSubmit={handleSavePin}
            className="w-80 rounded-2xl bg-[#161b22] border border-slate-700 p-4 text-white shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Додати мітку</h3>
              <button
                type="button"
                onClick={() => setDraftPin(null)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <div className="text-[11px] text-slate-400 font-mono">
              {draftPin.lat}, {draftPin.lng}
            </div>

            <input
              type="text"
              placeholder="Назва (напр. Коворкінг Hub)"
              value={draftForm.name}
              onChange={(e) => setDraftForm({ ...draftForm, name: e.target.value })}
              className="w-full px-3 py-1.5 text-sm rounded-lg bg-slate-900 border border-slate-700 focus:outline-none focus:border-blue-500"
              required
            />

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Позначка (КВ / ⚽)"
                value={draftForm.short}
                onChange={(e) => setDraftForm({ ...draftForm, short: e.target.value })}
                className="px-3 py-1.5 text-sm rounded-lg bg-slate-900 border border-slate-700"
              />
              <select
                value={draftForm.category}
                onChange={(e) => setDraftForm({ ...draftForm, category: e.target.value })}
                className="px-2 py-1.5 text-xs rounded-lg bg-slate-900 border border-slate-700"
              >
                <option value="campus">Корпус</option>
                <option value="food">Кава / Їжа</option>
                <option value="sport">Спорт / Стадіон</option>
                <option value="hub">Коворкінг / Хаб</option>
                <option value="club">Гурток / Студклуб</option>
                <option value="dorm">Гуртожиток</option>
                <option value="print">Друк / Копіцентр</option>
                <option value="shelter">Укриття</option>
                <option value="other">Інше (ввести своє)</option>
              </select>
            </div>

            {draftForm.category === 'other' && (
              <input
                type="text"
                placeholder="Що це за мітка? (напр. Парковка)"
                value={draftForm.customCategoryLabel}
                onChange={(e) =>
                  setDraftForm({ ...draftForm, customCategoryLabel: e.target.value })
                }
                className="w-full px-3 py-1.5 text-sm rounded-lg bg-slate-900 border border-blue-500/60 focus:outline-none focus:border-blue-400"
                required
              />
            )}

            <input
              type="text"
              placeholder="Адреса (підтягнеться сама)"
              value={draftForm.address}
              onChange={(e) => setDraftForm({ ...draftForm, address: e.target.value })}
              className="w-full px-3 py-1.5 text-sm rounded-lg bg-slate-900 border border-slate-700"
            />

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDraftPin(null)}
                className="flex-1 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs"
              >
                Скасувати
              </button>
              <button
                type="submit"
                className="flex-1 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-medium"
              >
                Зберегти
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}