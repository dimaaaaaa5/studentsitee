// Послуги в будівлі використовують її адресу та точку навігації, але не транспорт.
import { buildings } from './buildings.js';
import { dormitories } from './dormitories.js';

const hosts = new Map([...buildings, ...dormitories].map((place) => [place.id, place]));

function inside(hostId, id, category, name, description, short) {
  const { lat, lng, address } = hosts.get(hostId);
  return { id, category, name, address, lat, lng, description, short, hostId };
}

function place(id, category, name, address, lat, lng, details = {}) {
  return { id, category, name, address, lat, lng, ...details };
}

export const places = [
  inside('c28', 'third-floor', 'hub', 'Студентський простір «ІІІ поверх»', 'Студентська бібліотека, 3-й поверх'),
  inside('c1', 'lis', 'hub', 'L.I.S. (Learning Inspiring Space)', 'Студентський простір, I корпус'),
  inside('c23', 'startup-school', 'hub', 'Tech StartUp School', 'XXIII корпус'),
  inside('c23', 'business-school', 'hub', 'Tech Business School', 'XXIII корпус'),

  inside('main', 'student-union', 'club', 'Колегія та профком студентів', 'Головний корпус, кім. 235'),
  inside('c26', 'prosvita', 'club', 'Народний дім «Просвіта»', 'XXVI корпус, 5-й поверх'),
  inside('c28', 'cinema', 'club', 'Кіноклуб «КіноМанія»', 'Студентська бібліотека, простір «ІІІ поверх»'),
  inside('c1', 'mentoring', 'hub', 'Центр тьюторства і менторства', 'I корпус, простір L.I.S.'),

  inside('main', 'admission', 'administration', 'Приймальна комісія', 'Головний корпус, кім. 101'),
  inside('main', 'student-office', 'administration', 'Студентський відділ', 'Головний корпус, кім. 106'),
  inside('dorm-7', 'dorm-office', 'administration', 'Дирекція студентського містечка', 'Гуртожиток №7, кім. 1'),
  inside('c36', 'psychology', 'medical', 'Психологічна служба', 'XXXVI корпус, каб. 805'),
  place('clinic', 'medical', 'Студентська поліклініка', 'вул. Бой-Желенського, 14', 49.8280031, 24.015623),

  inside('c1', 'canteen-1', 'food', 'Їдальня I корпусу'),
  inside('main', 'buffet-main', 'food', 'Буфет головного корпусу', 'Головний корпус, 2-й поверх'),
  inside('c4', 'buffet-4', 'food', 'Буфет IV корпусу'),
  inside('c5', 'buffet-5', 'food', 'Буфет V корпусу', 'У довіднику СКХ вказано вул. Степана Бандери, 30.'),
  inside('c8', 'buffet-8', 'food', 'Буфет VIII корпусу', 'Буфет корпусу проблемної хімії · пл. Святого Юра, 3/4 за довідником СКХ'),
  inside('c19', 'buffet-19', 'food', 'Буфет на Князя Романа', 'XIX корпус, вул. Князя Романа, 1/3'),
  inside('c1', 'coffee-spot', 'food', 'Urban Coffee', 'I корпус', '☕'),
  place('baguette', 'food', 'Пекарня-кафе «Багет»', 'вул. Генерала Чупринки, 68', 49.8304956, 24.0080336, { short: '🥖' }),

  place('pool', 'sport', 'Басейн Львівської політехніки', 'вул. Уласа Самчука, 14', 49.8235185, 24.0298494, {
    description: 'Спорткомплекс у Стрийському парку, корпуси XXI–XXII. Позначено комплекс.',
  }),
  place('student-sports', 'sport', 'Спортивний майданчик студентського містечка', 'вул. Миколи Лукаша, 4', 49.8269209, 24.0119422, {
    description: 'Зона спортивних майданчиків біля гуртожитку №5',
  }),

  place('sim23-bandery', 'shop', 'Сім23', 'вул. Степана Бандери, 17', 49.8345855, 24.0155638),
  place('blyzenko-bandery-29', 'shop', 'Близенько', 'вул. Степана Бандери, 29', 49.8345473, 24.0137299),
  place('blyzenko-bandery-69', 'shop', 'Близенько', 'вул. Степана Бандери, 69', 49.8346557, 24.0074113),
  place('sim23-lukasha', 'shop', 'Сім23', 'вул. Миколи Лукаша, 6', 49.827132, 24.0129331),
  place('silpo-sakharova', 'shop', 'Сільпо', 'вул. Академіка Сахарова, 45', 49.8210271, 24.0181902),
  place('blyzenko-sakharova', 'shop', 'Близенько', 'вул. Академіка Сахарова, 8', 49.8318571, 24.0169045),
  place('simi-lazarenka', 'shop', 'Сімі', 'вул. Академіка Лазаренка, 40', 49.817974, 24.012561),
  place('groceries-lazarenka', 'shop', 'Продукти', 'вул. Академіка Лазаренка, 48', 49.8182852, 24.0138974),
  place('simi-holoskom', 'shop', 'Сімі', 'вул. Під Голоском, 16а', 49.8717128, 24.0097253),
  place('groceries-holoskom', 'shop', 'Продуктова хата', 'вул. Під Голоском, 17в', 49.8692469, 24.0099733, { aliases: ['Продукти'] }),
  place('sim23-puliuia', 'shop', 'Сім23', 'вул. Івана Пулюя, 19', 49.802296, 23.991688),
  place('blyzenko-puliuia', 'shop', 'Близенько', 'вул. Івана Пулюя, 40', 49.8010945, 23.9886132),
  place('silpo-soborna', 'shop', 'Сільпо', 'пл. Соборна, 14–15', 49.8386076, 24.034095, { aliases: ['Соборна 15'] }),

  place('kopidruk', 'print', 'Копідрук', 'вул. Архітекторська, 7', 49.835697, 24.0125692),
  place('liube', 'print', 'Любе Плюс', 'вул. Степана Бандери, 5а', 49.8346223, 24.0178784),
  place('integrator', 'print', 'Інтегратор', 'вул. Степана Бандери, 35', 49.8344673, 24.0127979),
  place('opera', 'culture', 'Оперний театр', 'просп. Свободи, 28', 49.8436948, 24.0264391, {
    description: 'Львівський національний академічний театр опери та балету імені Соломії Крушельницької',
  }),
];
