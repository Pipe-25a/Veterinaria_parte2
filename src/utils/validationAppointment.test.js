import { afterEach, describe, expect, it, vi } from 'vitest'
import { validationAppointment } from './validationAppointment'

const validAppointment = (date, time) => ({
  petName: 'Luna',
  species: 'dog',
  date,
  time,
  service: 'Control',
})

describe('validationAppointment date and time', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('accepts today when the appointment time is in the future', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 12, 12, 0))

    const result = validationAppointment(validAppointment('2026-12-12', '12:30'))

    expect(result.isValid).toBe(true)
    expect(result.errors).toEqual({})
  })

  it('rejects today when the appointment time has passed', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 12, 12, 0))

    const result = validationAppointment(validAppointment('2026-12-12', '11:59'))

    expect(result.errors.time).toBe('La hora no puede estar en el pasado')
  })

  it('rejects yesterday', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 12, 12, 0))

    const result = validationAppointment(validAppointment('2026-12-11', '12:30'))

    expect(result.errors.date).toBe('La fecha no puede ser en el pasado')
  })

  it('accepts tomorrow', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 12, 12, 0))

    const result = validationAppointment(validAppointment('2026-12-13', '00:01'))

    expect(result.isValid).toBe(true)
    expect(result.errors).toEqual({})
  })
})
