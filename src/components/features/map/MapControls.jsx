import { useState } from 'react';
import { categories, searchPlaces, transportFor } from '@/utils/campusMap';

const filters = { all: 'Усе', campus: 'Корпуси', life: 'Студлайф' };

export function MapControls({ places, filter, onFilter, onSelect }) {
  const [query, setQuery] = useState('');
  const results = searchPlaces(places, query);
  const choose = (place) => {
    setQuery('');
    onSelect(place);
  };

  return (
    <div className="absolute top-3 left-12 right-2 z-[1000] max-w-md rounded-xl border border-slate-700 bg-slate-900/95 p-1 backdrop-blur">
      <div className="flex flex-wrap gap-1">
        {Object.entries(filters).map(([key, label]) => (
          <button
            key={key}
            aria-pressed={filter === key}
            onClick={() => { setQuery(''); onFilter(key); }}
            className={`px-2 py-1 text-xs rounded-lg font-medium transition ${
              filter === key ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            {label}
          </button>
        ))}
        <select
          aria-label="Категорія локацій"
          className="min-w-20 w-24 grow rounded-lg bg-slate-800 text-xs p-1"
          value={filter === 'life' || filter === 'all' ? '' : filter}
          onChange={(e) => { setQuery(''); onFilter(e.target.value || 'all'); }}
        >
          <option value="">Категорії</option>
          {Object.entries(categories).map(([key, { label }]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>
      <form
        onSubmit={(e) => { e.preventDefault(); if (results.length) choose(results[0]); }}
      >
        <input
          type="search"
          aria-label="Пошук по всій карті"
          placeholder="Назва, адреса, VI, Г8"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mt-1 w-full rounded-lg bg-slate-800 px-2 py-1.5 text-xs focus:outline-blue-500"
        />
        {query.trim() && (
          <div className="max-h-48 overflow-y-auto overscroll-contain text-xs">
            {results.map((place) => (
              <button
                key={place.id}
                type="button"
                onClick={() => choose(place)}
                className="block w-full rounded-lg p-2 text-left hover:bg-slate-700 focus:bg-slate-700"
              >
                {place.name}{place.description && ` · ${place.description}`}
                <span className="block text-slate-400">{place.address}</span>
              </button>
            ))}
            {!results.length && <p className="p-2 text-slate-400">Нічого не знайдено</p>}
          </div>
        )}
      </form>
    </div>
  );
}

function Stop({ stop }) {
  return (
    <div className="mb-2">
      <span className="text-xs text-slate-400 block mb-1">Зуп. {stop.name}</span>
      <div className="flex flex-wrap gap-1.5">
        {stop.routes.map((route) => (
          <span key={route} className="px-2 py-1 text-xs rounded-md bg-blue-500/20 text-blue-300 border border-blue-500/30">
            {route}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Transport({ place }) {
  const [first, ...more] = transportFor(place);
  if (!first) return null;
  return (
    <div className="mb-3">
      <h3 className="text-xs uppercase tracking-wider text-slate-400 mb-2">Як доїхати</h3>
      <Stop stop={first} />
      {place.transportNote && <p className="text-xs text-slate-300 mb-2">{place.transportNote}</p>}
      {!!more.length && (
        <details className="text-xs text-slate-400">
          <summary className="cursor-pointer mb-2">Інші зупинки · до 15 хв пішки</summary>
          <p className="mb-2">Час орієнтовний. Зупинки можуть різнитися залежно від напрямку.</p>
          {more.map((stop) => <Stop key={stop.name} stop={stop} />)}
        </details>
      )}
      <a href="https://www.eway.in.ua/ua/cities/lviv" target="_blank" rel="noopener noreferrer"
        className="block text-xs text-emerald-400 hover:underline">
        Перевірити напрямок і рух транспорту в EasyWay ↗
      </a>
    </div>
  );
}
