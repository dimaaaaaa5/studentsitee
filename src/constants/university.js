// Institutes (faculties) and departments of Lviv Polytechnic used in student profiles.
// Abbreviated list for the demo — a backend would serve the full directory.
export const INSTITUTES = {
  ikni: {
    short: 'ІКНІ',
    name: 'Інститут комп’ютерних наук та інформаційних технологій',
    departments: {
      sshi: 'Систем штучного інтелекту',
      pz: 'Програмного забезпечення',
      ism: 'Інформаційних систем та мереж',
      sapr: 'Систем автоматизованого проєктування',
    },
  },
  ikta: {
    short: 'ІКТА',
    name: 'Інститут комп’ютерних технологій, автоматики та метрології',
    departments: {
      eom: 'Електронних обчислювальних машин',
      zi: 'Захисту інформації',
      ksm: 'Комп’ютеризованих систем автоматики',
    },
  },
  ipm: {
    short: 'ІПМ',
    name: 'Інститут прикладної математики та фундаментальних наук',
    departments: {
      pm: 'Прикладної математики',
      vm: 'Вищої математики',
      fiz: 'Фізики',
    },
  },
  itre: {
    short: 'ІТРЕ',
    name: 'Інститут телекомунікацій, радіоелектроніки та електронної техніки',
    departments: {
      tk: 'Телекомунікацій',
      ree: 'Радіоелектронних пристроїв та систем',
    },
  },
  iard: {
    short: 'ІАРД',
    name: 'Інститут архітектури та дизайну',
    departments: {
      dizain: 'Дизайну та основ архітектури',
      arch: 'Архітектурного проєктування',
    },
  },
  ignh: {
    short: 'ІГСН',
    name: 'Інститут гуманітарних та соціальних наук',
    departments: {
      ifl: 'Іноземних мов',
      ukr: 'Української мови',
    },
  },
  inem: {
    short: 'ІНЕМ',
    name: 'Інститут економіки і менеджменту',
    departments: {
      man: 'Менеджменту організацій',
      mkt: 'Маркетингу і логістики',
    },
  },
}

export const STUDY_YEARS = [
  { value: '1', label: '1 курс (бакалаврат)' },
  { value: '2', label: '2 курс (бакалаврат)' },
  { value: '3', label: '3 курс (бакалаврат)' },
  { value: '4', label: '4 курс (бакалаврат)' },
  { value: '5', label: '1 курс (магістратура)' },
  { value: '6', label: '2 курс (магістратура)' },
]

export const instituteOptions = () => Object.entries(INSTITUTES).map(([value, i]) => ({ value, label: `${i.short} — ${i.name}` }))
export const departmentOptions = (institute) =>
  Object.entries(INSTITUTES[institute]?.departments ?? {}).map(([value, label]) => ({ value, label: `Кафедра ${label.toLowerCase()}` }))

export const getInstitute = (key) => INSTITUTES[key]
export const getDepartmentName = (institute, department) => INSTITUTES[institute]?.departments[department]

/** "1 курс", "2 курс магістратури" */
export const formatStudyYear = (year) => (Number(year) > 4 ? `${Number(year) - 4} курс магістратури` : `${year} курс`)

export const INTEREST_SUGGESTIONS = ['Хакатони', 'Футбол', 'Настільні ігри', 'Фотографія', 'Подорожі', 'Музика', 'Волонтерство', 'Кіно', 'Стартапи', 'Наука', 'Книги', 'Біг']

/**
 * Код напряму в корпоративній пошті: ім'я.прізвище.КОД.РІК@lpnu.ua.
 * За ним під час реєстрації заповнюються інститут, кафедра і спеціальність.
 * Додавайте нові коди сюди.
 */
export const EMAIL_PROGRAMS = {
  ir: { institute: 'ikni', department: 'sapr', specialty: 'Системна інженерія' },
}

/** Навчання з корпоративної пошти: напрям за кодом, курс — за роком вступу. */
export function studyFromEmail(email = '', now = new Date()) {
  const [, , code = '', yearText = ''] = email.split('@')[0].toLowerCase().split('.')
  const result = { ...(EMAIL_PROGRAMS[code] ?? {}) }
  const entered = Number(yearText)
  // Навчальний рік починається у вересні.
  const academicYear = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1
  if (entered >= 2000 && entered <= academicYear) result.year = Math.min(6, academicYear - entered + 1)
  return result
}
