import { api, obtenerMensajeError } from './api'

export const APPOINTMENT_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  RESCHEDULED: 'rescheduled',
  CANCELLED: 'cancelled',
}

// Compatibilidad con código previo
export const ESTADOS = {
  PENDIENTE: 'pending',
  CONFIRMADA: 'confirmed',
  REAGENDADA: 'rescheduled',
  CANCELADA: 'cancelled',
}

const STATUS_MAP = {
  pendiente: APPOINTMENT_STATUS.PENDING,
  confirmada: APPOINTMENT_STATUS.CONFIRMED,
  reagendada: APPOINTMENT_STATUS.RESCHEDULED,
  cancelada: APPOINTMENT_STATUS.CANCELLED,
}

const normalizeStatus = (status) => {
  const key = String(status ?? '').toLowerCase()
  if (STATUS_MAP[key]) return STATUS_MAP[key]
  return Object.values(APPOINTMENT_STATUS).includes(key)
    ? key
    : APPOINTMENT_STATUS.PENDING
}

// Respuesta del backend -> forma que usan las páginas.
// Si los nombres de campos del backend difieren, se ajusta SOLO aquí.
export const normalizeAppointment = (raw) => {
  if (!raw || typeof raw !== 'object') return null
  return {
    id: raw.id,
    code: raw.code ?? raw.comprobante ?? null,
    petId: raw.petId ?? raw.pet?.id ?? null,
    petName: raw.petName ?? raw.pet?.name ?? '',
    serviceId: raw.serviceId ?? raw.service?.id ?? null,
    date: raw.date ?? raw.fecha ?? '',
    time: raw.time ?? raw.hora ?? '',
    type: raw.type ?? raw.tipo ?? raw.service?.name ?? '',
    status: normalizeStatus(raw.status ?? raw.estado),
    reason: raw.reason ?? raw.motivo ?? '',
  }
}

// Formulario -> cuerpo del POST. El dueño NO se envía: sale del token (B3).
const toRequest = (data) => ({
  petId: Number(data.petId ?? data.mascotaId),
  serviceId: data.serviceId ?? null,
  type: data.type ?? data.tipo,
  date: data.date ?? data.fecha,
  time: data.time ?? data.hora,
  reason: data.reason ?? data.motivo ?? '',
})

// Todas devuelven { ok, ... } igual que antes, pero ahora son async.
const fail = (error) => ({
  ok: false,
  error: obtenerMensajeError(error),
  status: error.response?.status,
})

export const getMyAppointments = async () => {
  try {
    const { data } = await api.get('/appointments')
    return { ok: true, appointments: data.map(normalizeAppointment) }
  } catch (error) {
    return fail(error)
  }
}

// Para recepción/clínico: el backend devuelve todo según el rol
export const getAllAppointments = async () => {
  const result = await getMyAppointments()
  if (!result.ok) return result
  const sorted = [...result.appointments].sort((a, b) =>
    `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
  )
  return { ok: true, appointments: sorted }
}

export const getAppointmentById = async (id) => {
  try {
    const { data } = await api.get(`/appointments/${id}`)
    const appointment = normalizeAppointment(data)
    return { ok: true, appointment, cita: appointment }
  } catch (error) {
    return fail(error)
  }
}

export const getAvailability = async (serviceId, date) => {
  try {
    const { data } = await api.get('/appointments/availability', {
      params: { serviceId, date },
    })
    return { ok: true, slots: data }
  } catch (error) {
    return fail(error)
  }
}

export const bookAppointment = async (data) => {
  const body = toRequest(data)
  if (!body.petId || !body.date || !body.time || !body.type) {
    return { ok: false, error: 'Completa todos los campos' }
  }
  try {
    const { data: created } = await api.post('/appointments', body)
    const appointment = normalizeAppointment(created)
    return { ok: true, appointment, cita: appointment }
  } catch (error) {
    return fail(error) // el 409 llega aquí con el mensaje del backend
  }
}

const patchAppointment = async (path, body) => {
  try {
    const { data } = await api.patch(path, body)
    const appointment = normalizeAppointment(data)
    return { ok: true, appointment, cita: appointment }
  } catch (error) {
    return fail(error)
  }
}

export const confirmAppointment = (id) =>
  patchAppointment(`/appointments/${id}/confirm`)

export const cancelAppointment = (id) =>
  patchAppointment(`/appointments/${id}/cancel`)

export const rescheduleAppointment = (id, newDate, newTime) =>
  patchAppointment(`/appointments/${id}/reschedule`, {
    date: newDate,
    time: newTime,
  })
