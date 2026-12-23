export const LVIV_BOUNDS = [
  [49.76, 23.88],
  [49.92, 24.16],
];

export const categories = {
  campus: { label: 'Корпуси', icon: '★', bg: '#1e293b', border: '#60a5fa' },
  dorm: { label: 'Гуртожитки', icon: 'Г', bg: '#164e63', border: '#22d3ee' },
  library: { label: 'Бібліотеки', icon: '📚', bg: '#37306b', border: '#c4b5fd' },
  food: { label: 'Харчування', icon: '🍴', bg: '#92400e', border: '#fbbf24' },
  sport: { label: 'Спорт', icon: '⚽', bg: '#065f46', border: '#34d399' },
  hub: { label: 'Хаби', icon: '💻', bg: '#4c1d95', border: '#a78bfa' },
  club: { label: 'Студентські клуби', icon: '🎭', bg: '#831843', border: '#f472b6' },
  print: { label: 'Копіцентри', icon: '🖨️', bg: '#3f3f46', border: '#a1a1aa' },
  shop: { label: 'Магазини', icon: '🛒', bg: '#365314', border: '#a3e635' },
  medical: { label: 'Медицина', icon: '🏥', bg: '#881337', border: '#fb7185' },
  culture: { label: 'Культура', icon: '🎭', bg: '#701a75', border: '#e879f9' },
  administration: { label: 'Адміністрація', icon: '🏛️', bg: '#164e63', border: '#7dd3fc' },
  shelter: { label: 'Укриття', icon: '🛡️', bg: '#7f1d1d', border: '#f87171' },
  other: { label: 'Інше', icon: '★', bg: '#334155', border: '#cbd5e1' },
};

export function matchesCategory(place, filter) {
  if (filter === 'all') return true;
  if (filter === 'life') return place.category !== 'campus' || Boolean(place.secondary);
  return place.category === filter || place.secondary === filter;
}

export function transportFor(place) {
  if (place.category !== 'campus' && place.category !== 'dorm') return [];
  if (place.transportStops?.length) return place.transportStops;
  return place.nearestStop && place.routes?.length
    ? [{ name: place.nearestStop, routes: place.routes }]
    : [];
}

export function isClassroom(place) {
  return place.category === 'campus' && place.classroom !== false;
}

function normalize(value) {
  return value.toLowerCase().replace(/['’ʼ.]/g, '').replace(/[№,«»()/–-]+/g, ' ')
    .replace(/карпінського/g, 'старосольських').replace(/\blis\b/g, 'ліс').replace(/карпинця/g, 'карпінця')
    .replace(/\s+/g, ' ').trim();
}

const roman = ['', 'i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix'];
function buildingLabel(number) {
  const tens = ['', 'x', 'xx', 'xxx', 'xl'][Math.floor(number / 10)];
  return tens + roman[number % 10];
}

export function searchPlaces(places, input) {
  const query = normalize(input);
  if (!query) return [];
  const dorm = query.match(/^(?:гуртожиток|гурт|г)\s*(\d+)$/);
  const campus = query.replace(/[іх]/g, (c) => c === 'і' ? 'i' : 'x')
    .match(/^(?:(?:корпус|корп|к)\s*)?(\d{1,2}|[ivxl]+)\s*([aа])?(?:\s*(?:корпус|корп|к))?$/);
  if (dorm || campus) {
    const number = campus?.[1];
    if (Number(number) > 40) return [];
    const label = dorm ? `г${dorm[1]}` :
      (Number(number) ? buildingLabel(Number(number)) : number) + (campus[2] ? ' а' : '');
    return places.filter((p) => p.category === (dorm ? 'dorm' : 'campus') && normalize(p.short) === label);
  }

  const tokens = query.split(' ');
  return places.filter((p) => {
    const text = normalize([p.name, p.short, p.address, p.description, p.customCategoryLabel,
      categories[p.category]?.label, ...(p.aliases || [])].join(' '));
    return tokens.every((token) => text.includes(token));
  });
}
