export const ROLES = { ADMIN: 'admin', VET: 'vet', DUENO: 'dueno', RECEPCIONISTA: 'recepcionista' }
export const ROLE_HOME = { admin: '/admin', vet: '/vet', dueno: '/dueno', recepcionista: '/vet' }

const BACKEND_TO_FRONTEND = {
  ADMIN: 'admin',
  VETERINARIO: 'vet',
  RECEPCIONISTA: 'recepcionista',
  CLIENTE: 'dueno',
}

export function normalizeRole(raw) {
  if (!raw) return null
  return BACKEND_TO_FRONTEND[raw] ?? raw.toLowerCase()
}