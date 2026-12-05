// Порожньо: дані прийдуть з бази даних через шар services/.
export const PROJECTS = []

export const PROJECT_STATUS = {
  recruiting: { label: 'Шукають учасників', tone: 'green' },
  active: { label: 'В розробці', tone: 'primary' },
  done: { label: 'Завершено', tone: 'neutral' },
}

// Suggestions for the "required skills" / "roles" inputs in the create form.
export const SKILL_SUGGESTIONS = [
  'React', 'TypeScript', 'Node.js', 'Python', 'C++', 'Go', 'Flutter', 'Figma', 'UX',
  'IoT', 'ML', 'PostgreSQL', 'Docker', 'MQTT', 'Telegram API', 'ARCore', 'Pandas',
]
export const ROLE_SUGGESTIONS = ['Frontend', 'Backend', 'Mobile', 'UI/UX', 'Embedded', 'Data', 'QA', 'DevOps', 'Security']
