import { buildings } from './map/buildings.js';
import { dormitories } from './map/dormitories.js';
import { places } from './map/places.js';
import { transport } from './map/transport.js';
import { categories } from '../utils/campusMap.js';

export const PAIR_TIMES = [
  { num: 1, start: '08:30', end: '09:50' },
  { num: 2, start: '10:05', end: '11:25' },
  { num: 3, start: '11:40', end: '13:00' },
  { num: 4, start: '13:15', end: '14:35' },
  { num: 5, start: '14:50', end: '16:10' },
  { num: 6, start: '16:25', end: '17:45' },
];

export const CAMPUSES = [
  ...[...buildings, ...dormitories].map((place) => {
    const transportStops = transport[place.id];
    const { name: nearestStop, routes } = transportStops[0];
    return { ...place, nearestStop, routes, transportStops };
  }),
  ...places.map((place) => ({ ...place, short: place.short || categories[place.category].icon })),
];
