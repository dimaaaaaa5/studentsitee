// Порожньо: дані прийдуть з бази даних через шар services/.
export const STUDENTS = []

export const getStudent = (id) => STUDENTS.find((s) => s.id === id)
export const fullName = (p) => `${p.firstName} ${p.lastName}`
