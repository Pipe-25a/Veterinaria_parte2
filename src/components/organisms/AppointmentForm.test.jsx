import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AppointmentForm } from './AppointmentForm'

const getServices = vi.hoisted(() => vi.fn())

vi.mock('../../services/catalogService', () => ({ getServices }))

describe('AppointmentForm', () => {
    beforeEach(() => {
        getServices.mockResolvedValue({
            ok: true,
            services: [{ id: 'service-1', name: 'Consulta general' }],
        })
    })

    it('limita la fecha de la cita a hoy o una fecha posterior', async () => {
        render(<AppointmentForm onSubmit={vi.fn()} />)

        const today = new Date()
        today.setMinutes(today.getMinutes() - today.getTimezoneOffset())
        const todayString = today.toISOString().slice(0, 10)

        expect(await screen.findByLabelText('Fecha de la cita')).toHaveAttribute('min', todayString)
    })
})
