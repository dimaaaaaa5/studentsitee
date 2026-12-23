import test from 'node:test';
import assert from 'node:assert/strict';
import { CAMPUSES as places, PAIR_TIMES } from '../src/data/campuses.js';
import {
  categories, isClassroom, LVIV_BOUNDS, matchesCategory, searchPlaces, transportFor,
} from '../src/utils/campusMap.js';

const byId = new Map(places.map((place) => [place.id, place]));
const filtered = (category) => places.filter((place) => matchesCategory(place, category));

test('IDs, addresses, bounds and shared locations', () => {
  assert.equal(byId.size, places.length);
  const [[south, west], [north, east]] = LVIV_BOUNDS;
  const points = new Set();
  for (const p of places) {
    assert.ok(p.id && p.name.trim() && p.short.trim() && p.address.trim(), p.id);
    assert.ok(Object.hasOwn(categories, p.category), p.id);
    assert.ok(Number.isFinite(p.lat) && south <= p.lat && p.lat <= north, p.id);
    assert.ok(Number.isFinite(p.lng) && west <= p.lng && p.lng <= east, p.id);
    const coords = [p.lat, p.lng];
    if (p.hostId) {
      const host = byId.get(p.hostId);
      assert.deepEqual(coords, [host.lat, host.lng], p.id);
      assert.equal(p.address, host.address);
    } else {
      assert.ok(!points.has(coords.join()), p.id);
      points.add(coords.join());
    }
  }
});

test('Roman labels, dormitory numbers and saved schedules', () => {
  const labels = 'I II III IV V VI VI-А VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI XXII XXIII XXIII-А XXV XXVI XXVII XXVIII XXIX XXX XXXII XXXIII XXXIV XXXV XXXVI XXXVII XXXVIII XL'.split(' ');
  const numbered = filtered('campus').filter((p) => /^[IVXL]/.test(p.short));
  assert.deepEqual(numbered.map((p) => p.short), labels);
  for (const p of numbered) assert.equal(p.name, `${p.short} корпус`);
  const dorms = [1, 3, 4, 5, 7, 8, 9, 10, 11, 12, 14, 15, 17, 18, 19, 20, 21, 22, 23];
  assert.deepEqual(filtered('dorm').map((p) => p.short), dorms.map((n) => `Г${n}`));
  assert.deepEqual(filtered('dorm').map((p) => p.name), dorms.map((n) => `Гуртожиток №${n}`));
  for (const id of 'main c1 c2 c3 c4 c5 c6 c7 c8 c9 c10 c11 c12 c19 c20 c28 lib'.split(' ')) {
    assert.ok(isClassroom(byId.get(id)), id);
  }
  assert.ok(places.filter(isClassroom).every((p) => p.category === 'campus'));
  assert.equal(isClassroom(byId.get('stadium-lp')), false);
  assert.deepEqual(PAIR_TIMES.map((p) => p.num), [1, 2, 3, 4, 5, 6]);
});

test('transport is restricted by category, with no duplicate routes or stops', () => {
  for (const p of places) {
    const stops = transportFor(p);
    if (!['campus', 'dorm'].includes(p.category)) {
      assert.deepEqual(stops, []);
      continue;
    }
    assert.equal(stops[0].name, p.nearestStop);
    assert.deepEqual(stops[0].routes, p.routes);
    assert.equal(new Set(stops.map((s) => s.name)).size, stops.length);
    const seen = new Set();
    for (const stop of stops) {
      assert.ok(stop.name.trim() && stop.routes.length);
      for (const route of stop.routes) {
        assert.match(route, /^(Автобус|Тролейбус|Трамвай) №[1-9]\d*а?$/);
        assert.ok(!seen.has(route), `${p.id} ${route}`);
        seen.add(route);
      }
    }
  }
  const legacy = { nearestStop: 'Під Голоском', routes: ['Автобус №37'] };
  for (const category of Object.keys(categories)) {
    assert.equal(transportFor({ ...legacy, category }).length, ['campus', 'dorm'].includes(category) ? 1 : 0);
  }
});

test('search and primary/secondary category filters', () => {
  for (const [query, id] of Object.entries({
    6: 'c6', VI: 'c6', '6 корпус': 'c6', '28 корпус': 'c28', XXVIII: 'c28',
    '6а': 'c6a', 'XXIII-А': 'c23a', ГК: 'main', Г8: 'dorm-8', 'Гуртожиток 8': 'dorm-8',
    'Гурт. №19': 'dorm-19', 'Бібліотека': 'lib', 'НТБ': 'lib', 'Кормушка': 'c26',
    'Оперний театр': 'opera', 'СІЛЬПО': 'silpo-sakharova', 'Карпінського, 6': 'c2',
    'Лукаша 1': 'dorm-7', 'L.I.S.': 'lis',
  })) assert.equal(searchPlaces(places, query)[0]?.id, id, query);
  assert.deepEqual(filtered('library').map((p) => p.id), ['lib', 'c28']);
  assert.ok(filtered('sport').includes(byId.get('stadium-lp')));
  assert.ok(filtered('food').includes(byId.get('c26')));
  assert.ok(filtered('life').includes(byId.get('lib')));
  assert.equal(filtered('all').length, places.length);
});
