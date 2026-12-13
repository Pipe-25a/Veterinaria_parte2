import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MyAppointments } from './MyAppointments'
import { MemoryRouter } from 'react-router-dom'
import { rescheduleAppointment } from '../../services/appointmentService'

const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
futureDate.setMinutes(futureDate.getMinutes() - futureDate.getTimezoneOffset())
const futureDateString = futureDate.toISOString().slice(0, 10)

vi.mock('../../services/appointmentService', () => ({
    getMyAppointments: vi.fn(async () => ({
        ok: true,
        appointments: [
            { id: 1, petId: 1, date: '2026-12-20', time: '10:00', type: 'Control', code: 'CIT-001', status: 'pending' },
        ],
    })),
    cancelAppointment: vi.fn(async () => ({ ok: true })),
    rescheduleAppointment: vi.fn(async () => ({ ok: true })),
    getFriendlyAppointmentError: (result) => result.status === 409
        ? 'Ese horario ya está ocupado. Elige otro horario.'
        : result.error,
}))
vi.mock('../../services/petService', () => ({
    getMyPets: vi.fn(async () => ({
        ok: true,
        pets: [{ id: 1, name: 'Luna', species: 'dog' }],
    })),
}))

describe('MyAppointments', () => {
    it('muestra el comprobante y no ofrece confirmar al dueño', async () => {
        render(<MemoryRouter><MyAppointments /></MemoryRouter>)

        expect(await screen.findByText('Luna')).toBeInTheDocument()
        expect(screen.getByText('Control')).toBeInTheDocument()
        expect(screen.getByText('Pendiente')).toBeInTheDocument()
        expect(screen.getByText('Comprobante: CIT-001')).toBeInTheDocument()
        expect(screen.queryByRole('button', { name: /Confirmar/i })).not.toBeInTheDocument()
    })

    it('muestra un mensaje claro cuando reagendar falla por conflicto (409)', async () => {
        rescheduleAppointment.mockResolvedValueOnce({
            ok: false,
            status: 409,
            error: 'Conflicto',
        })
        render(<MemoryRouter><MyAppointments /></MemoryRouter>)

        await userEvent.click(await screen.findByRole('button', { name: 'Reagendar' }))
        fireEvent.change(screen.getByLabelText(/Nueva fecha/), { target: { value: futureDateString } })
        fireEvent.change(screen.getByLabelText(/Nueva hora/), { target: { value: '11:00' } })
        await userEvent.click(screen.getByRole('button', { name: 'Guardar Cambios' }))

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Ese horario ya está ocupado. Elige otro horario.'
        )
        expect(rescheduleAppointment).toHaveBeenCalledWith(1, futureDateString, '11:00')
    })
})