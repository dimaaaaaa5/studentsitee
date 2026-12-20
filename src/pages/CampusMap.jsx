import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { CAMPUSES, PAIR_TIMES } from '../data/campuses';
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


const createCampusIcon = (short, isActive) =>
  L.divIcon({
    className: '',
    html: `<div style="
      display:flex;align-items:center;justify-content:center;
      min-width:${isActive ? 34 : 28}px;height:${isActive ? 34 : 28}px;
      padding:0 6px;border-radius:9999px;
      background:${isActive ? '#3b82f6' : '#1e293b'};
      color:#fff;font-weight:700;font-size:${isActive ? 12 : 10}px;
      border:2px solid ${isActive ? '#fff' : '#60a5fa'};
      box-shadow:0 2px 8px rgba(0,0,0,0.45);
      white-space:nowrap;
    ">${short}</div>`,
    iconSize: [isActive ? 34 : 28, isActive ? 34 : 28],
    iconAnchor: [isActive ? 17 : 14, isActive ? 17 : 14],
  });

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

function ChangeView({ center }) {
  const map = useMap();
  useEffect(() => {
    setTimeout(() => {
      map.invalidateSize();
    }, 100);
    if (center) map.flyTo(center, 16, { duration: 0.5 });
  }, [center, map]);
  return null;
}


export default function CampusMap() {
  const [selectedCampus, setSelectedCampus] = useState(CAMPUSES[0]);
  const [layerKey, setLayerKey] = useState('osm');
  const [userPos, setUserPos] = useState(null);
  const [routeMode, setRouteMode] = useState('foot');
  const [routeCoords, setRouteCoords] = useState([]);
  const [routeInfo, setRouteInfo] = useState(null);
  const [routeLoading, setRouteLoading] = useState(false);

  const [schedule, setSchedule] = useState(() => {
    const saved = localStorage.getItem('lp-user-schedule');
    return saved
      ? JSON.parse(saved)
      : [{ id: 1, pairNum: 2, subject: 'Вища математика', campusId: 'c4', room: '205' }];
  });
  const [newPair, setNewPair] = useState({ pairNum: 1, subject: '', campusId: 'main', room: '' });

  // Геолокація
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserPos([pos.coords.latitude, pos.coords.longitude]),
        () => {}
      );
    }
  }, []);

  // Збереження розкладу
  useEffect(() => {
    localStorage.setItem('lp-user-schedule', JSON.stringify(schedule));
  }, [schedule]);

  // Реальний маршрут через OSRM
  const buildRoute = async (mode = routeMode) => {
    setRouteMode(mode);
    const start = userPos || [CAMPUSES[0].lat, CAMPUSES[0].lng];
    const end = [selectedCampus.lat, selectedCampus.lng];

    if (start[0] === end[0] && start[1] === end[1]) {
      setRouteCoords([]);
      setRouteInfo({ text: 'Ви вже біля обраного корпусу' });
      return;
    }

    setRouteLoading(true);
    try {
      const profile = mode === 'car' ? 'driving' : mode === 'bike' ? 'cycling' : 'foot';
      const url = `https://router.project-osrm.org/route/v1/${profile}/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        const coords = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
        setRouteCoords(coords);

        const distM = route.distance;
        const distText = distM >= 1000 ? `${(distM / 1000).toFixed(2)} км` : `${Math.round(distM)} м`;
        const min = Math.max(1, Math.round(route.duration / 60));
        setRouteInfo({ distText, min, mode });
      }
    } catch {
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 p-4 h-[calc(100vh-80px)] text-white">
      {/* Стиль для темної версії OSM без API-ключа */}
      <style>{`
        .dark-osm-tiles {
          filter: invert(92%) hue-rotate(180deg) brightness(95%) contrast(90%);
        }
      `}</style>

      {/* Ліва частина: Карта */}
      <div className="lg:col-span-2 rounded-2xl overflow-hidden border border-slate-700/60 relative min-h-[420px]">
        {/* Перемикач стилю карти */}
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

          {CAMPUSES.map((campus) => (
            <Marker
              key={campus.id}
              position={[campus.lat, campus.lng]}
              icon={createCampusIcon(campus.short, selectedCampus.id === campus.id)}
              eventHandlers={{
                click: () => {
                  setSelectedCampus(campus);
                  setRouteCoords([]);
                  setRouteInfo(null);
                },
              }}
            >
              <Popup>
                <div className="text-slate-900">
                  <strong>{campus.name}</strong>
                  <br />
                  {campus.address}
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
              pathOptions={{ color: '#3b82f6', weight: 5, opacity: 0.9 }}
            />
          )}
        </MapContainer>
      </div>

      {/* Права панель */}
      <div className="flex flex-col gap-4 overflow-y-auto pr-1">
        <div className="rounded-2xl bg-[#161b22] p-4 border border-slate-700/60">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold">{selectedCampus.name}</h2>
              <p className="text-sm text-slate-400 mb-3">{selectedCampus.address}</p>
            </div>
            <select
              value={selectedCampus.id}
              onChange={(e) => {
                const c = CAMPUSES.find((item) => item.id === e.target.value);
                if (c) {
                  setSelectedCampus(c);
                  setRouteCoords([]);
                  setRouteInfo(null);
                }
              }}
              className="px-2 py-1 text-xs rounded-lg bg-slate-900 border border-slate-700 text-slate-200 max-w-[110px]"
            >
              {CAMPUSES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.short}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-3">
            <span className="text-xs uppercase tracking-wider text-slate-400 block mb-2">
              Як доїхати (зуп. {selectedCampus.nearestStop}):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {selectedCampus.routes.map((route) => (
                <span
                  key={route}
                  className="px-2 py-1 text-xs rounded-md bg-blue-500/20 text-blue-300 border border-blue-500/30"
                >
                  {route}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-2">
            <button
              onClick={() => buildRoute('foot')}
              className="py-1.5 text-xs rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/40 transition"
            >
              🚶 Пішки
            </button>
            <button
              onClick={() => buildRoute('bike')}
              className="py-1.5 text-xs rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 transition"
            >
              🚲 Вело
            </button>
            <button
              onClick={() => buildRoute('car')}
              className="py-1.5 text-xs rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 transition"
            >
              🚗 Авто
            </button>
          </div>

          {routeLoading && (
            <div className="text-xs text-slate-400 mb-2">Будуємо маршрут…</div>
          )}
          {routeInfo && !routeLoading && (
            <div className="mb-2 px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-xs flex items-center justify-between">
              {routeInfo.text ? (
                <span>{routeInfo.text}</span>
              ) : (
                <>
                  <span>
                    Відстань: <strong>{routeInfo.distText}</strong> • ~<strong>{routeInfo.min} хв</strong>
                  </span>
                  <button
                    onClick={() => openGoogleRoute(routeInfo.mode === 'car' ? 'driving' : routeInfo.mode === 'bike' ? 'bicycling' : 'walking')}
                    className="text-blue-400 hover:underline"
                  >
                    Google Maps →
                  </button>
                </>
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
              const campus = CAMPUSES.find((c) => c.id === item.campusId) || CAMPUSES[0];
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    setSelectedCampus(campus);
                    setRouteCoords([]);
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
                {CAMPUSES.map((c) => (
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
    </div>
  );
}