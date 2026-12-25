// Institutes (faculties) and verified specialty codes of Lviv Polytechnic.

export const INSTITUTES = {
  iadu: {
    short: 'ІАДУ',
    name: 'Інститут адміністрування, державного управління та професійного розвитку',
    departments: {},
  },
  iard: {
    short: 'ІАРД',
    name: 'Інститут архітектури та дизайну',
    departments: {
      arch: 'Архітектурного проєктування',
      aib: 'Архітектури та реставрації',
      dizain: 'Дизайну та основ архітектури',
      mist: 'Візуального дизайну та мистецтва',
      mb: 'Містобудування',
    },
  },
  ibis: {
    short: 'ІБІС',
    name: 'Інститут будівництва та інженерних систем',
    departments: {
      bk: 'Будівельних конструкцій та мостів',
      bv: 'Будівельного виробництва',
      gv: 'Гідравліки і сантехніки',
      tgv: 'Теплогазопостачання і вентиляції',
      ad: 'Автомобільних шляхів та мостів',
    },
  },
  igdg: {
    short: 'ІГДГ',
    name: 'Інститут геодезії',
    departments: {
      geod: 'Геодезії',
      ingg: 'Інженерної геодезії',
      kart: 'Картографії та геопросторового моделювання',
      kadastr: 'Кадастру територій',
      foto: 'Фотограмметрії та геоінформатики',
    },
  },
  ignh: {
    short: 'ІГСН',
    name: 'Інститут гуманітарних та соціальних наук',
    departments: {
      ifl: 'Іноземних мов',
      ukr: 'Української мови',
      ist: 'Історії, музеєзнавства і культурної спадщини',
      pol: 'Політології та міжнародних відносин',
      soc: 'Соціології та соціальної роботи',
      fil: 'Філософії',
    },
  },
  iesk: {
    short: 'ІЕСК',
    name: 'Інститут енергетики та систем керування',
    departments: {
      ea: 'Автоматизації та комп’ютерно-інтегрованих технологій',
      es: 'Електроенергетики та систем управління',
      em: 'Електромехатроніки та комп’ютеризованих електромеханічних систем',
      et: 'Теоретичної та загальної електротехніки',
      te: 'Теплоенергетики, теплових та атомних електричних станцій',
    },
  },
  ikni: {
    short: 'ІКНІ',
    name: 'Інститут комп’ютерних наук та інформаційних технологій',
    departments: {
      sshi: 'Систем штучного інтелекту',
      pz: 'Програмного забезпечення',
      ism: 'Інформаційних систем та мереж',
      sapr: 'Систем автоматизованого проєктування',
      asu: 'Автоматизованих систем управління',
      skm: 'Соціальних комунікацій та інформаційної діяльності',
      pl: 'Прикладної лінгвістики',
    },
  },
  ikta: {
    short: 'ІКТА',
    name: 'Інститут комп’ютерних технологій, автоматики та метрології',
    departments: {
      eom: 'Електронних обчислювальних машин',
      zi: 'Захисту інформації',
      ksm: 'Комп’ютеризованих систем автоматики',
      ik: 'Інформаційно-вимірювальних технологій',
      bi: 'Безпеки інформаційних технологій',
    },
  },
  imit: {
    short: 'ІМІТ',
    name: 'Інститут механічної інженерії та транспорту',
    departments: {
      ap: 'Автомобілебудування',
      tm: 'Технології машинобудування',
      ts: 'Транспортних технологій',
      pr: 'Проєктування та експлуатації машин',
      pm: 'Прикладної механіки та машинознавства',
    },
  },
  imfn: {
    short: 'ІМФН',
    name: 'Інститут прикладної математики та фундаментальних наук',
    departments: {
      pm: 'Прикладної математики',
      vm: 'Вищої математики',
      fiz: 'Фізики',
      om: 'Обчислювальної математики та програмування',
    },
  },
  inem: {
    short: 'ІНЕМ',
    name: 'Інститут економіки і менеджменту',
    departments: {
      man: 'Менеджменту організацій',
      mkt: 'Маркетингу і логістики',
      fin: 'Фінансів',
      ob: 'Обліку та аналізу',
      ek: 'Теоретичної та прикладної економіки',
      zp: 'Зовнішньоекономічної та митної діяльності',
    },
  },
  ippo: {
    short: 'ІППО',
    name: 'Інститут права, психології та інноваційної освіти',
    departments: {
      pravo: 'Конституційного та міжнародного права',
      kp: 'Кримінального права і процесу',
      cp: 'Цивільного права та процесу',
      ps: 'Теоретичної та практичної психології',
      ped: 'Педагогіки та інноваційної освіти',
      zh: 'Журналістики та засобів масової комунікації',
    },
  },
  istr: {
    short: 'ІСТР',
    name: 'Інститут сталого розвитку ім. В. Чорновола',
    departments: {
      ekol: 'Екології та збалансованого природокористування',
      tur: 'Туризму',
      bzh: 'Цивільної безпеки',
      pzd: 'Підприємництва та екологічної експертизи товарів',
    },
  },
  itre: {
    short: 'ІТРЕ',
    name: 'Інститут телекомунікацій, радіоелектроніки та електронної техніки',
    departments: {
      tk: 'Телекомунікацій',
      ree: 'Радіоелектронних пристроїв та систем',
      ep: 'Електронних приладів',
      nf: 'Напівпровідникової електроніки',
      ft: 'Фотоніки',
    },
  },
  ixxt: {
    short: 'ІХХТ',
    name: 'Інститут хімії та хімічних технологій',
    departments: {
      oh: 'Органічної хімії',
      nh: 'Загальної хімії',
      fh: 'Фізичної, аналітичної та загальної хімії',
      tn: 'Технології нафти і газу',
      tb: 'Технології біологічно активних сполук, фармації та біотехнології',
      ht: 'Хімічної технології переробки пластмас',
    },
  },
}

/**
 * Повний перелік кодів спеціальностей (латиницею — як у корпоративній пошті @lpnu.ua)
 * зібраний із твоїх скріншотів.
 */
export const INSTITUTE_PROGRAMS = {
  iard: ['ar', 'arbs', 'arda', 'arm', 'armb', 'arrp', 'dzzv', 'ds', 'rm', 'rmm', 'dzm'],
  ibis: ['bd', 'bdad', 'bdvv', 'bdm', 'bdmb', 'bdmt', 'bdpc', 'bdtg', 'bdtk', 'gb', 'gbvi', 'pb', 'pbpb'],
  igdg: ['gd', 'gdig', 'gdzk', 'nz'],
  ignh: ['dkib', 'mv', 'mvmb', 'sz', 'szuu', 'sk', 'smus', 'sr', 'srso', 'st', 'dk'],
  iesk: ['av', 'avkv', 'avm', 'ae', 'aeae', 'ee', 'eeee', 'eem', 'se', 'te', 'tete', 'eeeb'],
  ikni: [
    'oi', 'shi', 'pp', 'ri', 'itis', 'itm', 'itup', 'vp', 'vpkt',
    'knit', 'knm', 'knsp', 'knsh', 'knus', 'pz', 'pzip', 'pzm',
    'sa', 'saad', 'sam', 'sasm', 'up', 'fl', 'flpl', 'kn',
  ],
  ikta: ['kb', 'ki', 'ir', 'avks', 'kiks', 'kisk', 'kisp', 'kbas', 'kbbi', 'kbst', 'knuo'],
  imit: ['at', 'atsm', 'la', 'mb', 'mz', 'mprs', 'mptm', 'ng', 'rtm', 'tt', 'ttop', 'tl', 'mp'],
  imfn: ['knik', 'mi', 'pm', 'pmpm', 'pf', 'pfgv', 'fi', 'mim'],
  inem: [
    'me', 'mk', 'ev', 'evme', 'ekeb', 'meba', 'mezd', 'melg', 'mem',
    'meoa', 'mkim', 'mkm', 'mkma', 'op', 'opag', 'fb', 'fbm', 'fbss', 'eb', 'ek', 'opm',
  ],
  ippo: ['ps', 'zhr', 'zhrzv', 'nopn', 'pv', 'pvpr', 'psps', 'pc'],
  istr: ['go', 'eo', 'eoek', 'eoes', 'pt', 'ptpb', 'tu', 'tutd', 'cb', 'tzpe', 'pi', 'cbpb', 'tzm'],
  itre: ['ik', 'itpa', 'an', 'anai', 'bi', 'biir', 'el', 'elea', 'mn', 'mnm', 'trim', 'trm', 'trpa', 'trsa', 'trte'],
  ixxt: ['bt', 'btbt', 'btm', 'frm', 'frfp', 'hr', 'hrbv', 'ht', 'htkh', 'htm', 'htnr', 'htpv', 'htts', 'hthd'],
}

/** Перевірені назви спеціальностей та кафедр (додавати сюди лише 100% точні). */
export const EMAIL_PROGRAMS = {
  ir: { institute: 'ikta', specialty: 'Інтернет речей' },
}

// Зворотна мапа: код з пошти -> ключ інституту
const CODE_TO_INSTITUTE = Object.entries(INSTITUTE_PROGRAMS).reduce((acc, [inst, codes]) => {
  for (const code of codes) acc[code] = inst
  return acc
}, {})

export const STUDY_YEARS = [
  { value: '1', label: '1 курс (бакалаврат)' },
  { value: '2', label: '2 курс (бакалаврат)' },
  { value: '3', label: '3 курс (бакалаврат)' },
  { value: '4', label: '4 курс (бакалаврат)' },
  { value: '5', label: '1 курс (магістратура)' },
  { value: '6', label: '2 курс (магістратура)' },
]

export const instituteOptions = () =>
  Object.entries(INSTITUTES).map(([value, i]) => ({
    value,
    label: `${i.short} — ${i.name}`,
  }))

export const departmentOptions = (institute) =>
  Object.entries(INSTITUTES[institute]?.departments ?? {}).map(([value, label]) => ({
    value,
    label: `Кафедра ${label.toLowerCase()}`,
  }))

export const getInstitute = (key) => INSTITUTES[key]
export const getDepartmentName = (institute, department) =>
  INSTITUTES[institute]?.departments[department]

/** "1 курс", "2 курс магістратури" */
export const formatStudyYear = (year) =>
  Number(year) > 4 ? `${Number(year) - 4} курс магістратури` : `${year} курс`

export const INTEREST_SUGGESTIONS = [
  'Хакатони',
  'Футбол',
  'Настільні ігри',
  'Фотографія',
  'Подорожі',
  'Музика',
  'Волонтерство',
  'Кіно',
  'Стартапи',
  'Наука',
  'Книги',
  'Біг',
]

/** Навчання з корпоративної пошти: інститут за кодом, курс — за роком вступу. */
export function studyFromEmail(email = '', now = new Date()) {
  const [, , code = '', yearText = ''] = email.split('@')[0].toLowerCase().split('.')
  const exact = EMAIL_PROGRAMS[code] ?? {}
  const institute = exact.institute || CODE_TO_INSTITUTE[code] || ''
  const result = {
    ...(institute && { institute }),
    ...(exact.department && { department: exact.department }),
    ...(exact.specialty && { specialty: exact.specialty }),
    ...(code && { programCode: code.toUpperCase() }),
  }

  const entered = Number(yearText)
  // Навчальний рік починається у вересні.
  const academicYear = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1
  if (entered >= 2000 && entered <= academicYear) {
    result.year = Math.min(6, academicYear - entered + 1)
  }
  return result
}