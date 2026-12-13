import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('./api', async (importOriginal) => {
  const original = await importOriginal()
  return {
    ...original,
    api: { get: vi.fn(), post: vi.fn(), patch: vi.fn() },
  }
})

import { api } from './api'
import {
  getMyAppointments,
  getAvailability,
  bookAppointment,
  confirmAppointment,
  cancelAppointment,
  rescheduleAppointment,
  getFriendlyAppointmentError,
  APPOINTMENT_STATUS,
} from './appointmentService'

const form = {
  petId: 1,
  type: 'Consulta',
  date: '2026-12-20',
  time: '10:00',
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('appointmentService', () => {
  it('muestra un mensaje específico cuando el horario está ocupado', () => {
    expect(getFriendlyAppointmentError({ status: 409, error: 'Conflicto' }))
      .toBe('Ese horario ya está ocupado. Elige otro horario.')
    expect(getFriendlyAppointmentError({ status: 400, error: 'Error de validación' }))
      .toBe('Error de validación')
  })

  it('lista las citas y normaliza el estado', async () => {
    api.get.mockResolvedValue({
      data: [{ idAppointment: 1, petId: 1, scheduledAt: '2026-12-20T10:00:00', statusName: 'PENDIENTE' }],
    })
    const result = await getMyAppointments()
    expect(api.get).toHaveBeenCalledWith('/appointments')
    expect(result.ok).toBe(true)
    expect(result.appointments[0].status).toBe(APPOINTMENT_STATUS.PENDING)
    expect(result.appointments[0].date).toBe('2026-12-20')
  })

  it('agenda una cita y no envía el dueño', async () => {
    api.post.mockResolvedValue({ data: { idAppointment: 5, receiptCode: 'CIT-005' } })
    const result = await bookAppointment(form)
    const body = api.post.mock.calls[0][1]
    expect(api.post.mock.calls[0][0]).toBe('/appointments')
    expect(body).not.toHaveProperty('duenoEmail')
    expect(result.ok).toBe(true)
    expect(result.appointment.code).toBe('CIT-005')
  })

  it('no llama a la API si faltan campos', async () => {
    const result = await bookAppointment({ petId: 1 })
    expect(result.ok).toBe(false)
    expect(api.post).not.toHaveBeenCalled()
  })

  it('devuelve el mensaje del backend cuando hay 409', async () => {
    api.post.mockRejectedValue({
      response: { status: 409, data: { message: 'Ese horario ya está ocupado' } },
    })
    const result = await bookAppointment(form)
    expect(result.ok).toBe(false)
    expect(result.status).toBe(409)
    expect(result.error).toBe('Ese horario ya está ocupado')
  })

  it('maneja error de red sin respuesta', async () => {
    api.post.mockRejectedValue({ code: 'ERR_NETWORK' })
    const result = await bookAppointment(form)
    expect(result.ok).toBe(false)
    expect(result.error).toMatch(/No fue posible contactar la API/)
  })

  it('confirma y cancela con PATCH', async () => {
    api.patch.mockResolvedValue({ data: { id: 1, statusName: 'CONFIRMADA' } })
    const confirmed = await confirmAppointment(1)
    expect(api.patch).toHaveBeenCalledWith('/appointments/1/confirm', undefined)
    expect(confirmed.appointment.status).toBe(APPOINTMENT_STATUS.CONFIRMED)

    api.patch.mockResolvedValue({ data: { id: 1, statusName: 'CANCELADA' } })
    const cancelled = await cancelAppointment(1)
    expect(api.patch).toHaveBeenCalledWith('/appointments/1/cancel', undefined)
    expect(cancelled.appointment.status).toBe(APPOINTMENT_STATUS.CANCELLED)
  })

  it('reagenda con nueva fecha y hora', async () => {
    api.patch.mockResolvedValue({ data: { id: 1, statusName: 'REAGENDADA' } })
    const result = await rescheduleAppointment(1, '2026-12-22', '11:00')
    expect(api.patch).toHaveBeenCalledWith('/appointments/1/reschedule', {
      scheduledAt: '2026-12-22T11:00:00',
    })
    expect(result.appointment.status).toBe(APPOINTMENT_STATUS.RESCHEDULED)
  })

  it('consulta disponibilidad con serviceId y fecha', async () => {
    api.get.mockResolvedValue({ data: ['09:00', '10:00'] })
    const result = await getAvailability(2, '2026-12-20')
    expect(api.get).toHaveBeenCalledWith('/appointments/availability', {
      params: { serviceId: 2, date: '2026-12-20' },
    })
    expect(result.slots).toEqual(['09:00', '10:00'])
  })
})