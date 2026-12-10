import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MyAppointments } from './MyAppointments'
import { MemoryRouter } from 'react-router-dom'
import { confirmAppointment } from '../../services/appointmentService'

vi.mock('../../services/appointmentService', () => ({
    getMyAppointments: vi.fn(async () => ({
        ok: true,
        appointments: [
            { id: 1, petId: 1, date: '2026-10-25', time: '10:00', type: 'Control', status: 'pending' },
        ],
    })),
    confirmAppointment: vi.fn(async () => ({ ok: true })),
    cancelAppointment: vi.fn(async () => ({ ok: true })),
    rescheduleAppointment: vi.fn(async () => ({ ok: true })),
}))
vi.mock('../../services/petService', () => ({
    getMyPets: vi.fn(async () => ({
        ok: true,
        pets: [{ id: 1, name: 'Luna', species: 'dog' }],
    })),
}))

describe('MyAppointments', () => {
    it('muestra las citas del dueño y permite confirmar', async () => {
        render(<MemoryRouter><MyAppointments /></MemoryRouter>)

        expect(await screen.findByText('Luna')).toBeInTheDocument()
        expect(screen.getByText('Control')).toBeInTheDocument()
        expect(screen.getByText('Pendiente')).toBeInTheDocument()

        const btnConfirm = screen.getByRole('button', { name: /Confirmar/i })
        await userEvent.click(btnConfirm)

        await waitFor(() => {
            expect(confirmAppointment).toHaveBeenCalledWith(1)
            expect(screen.queryByText('Cita no encontrada')).not.toBeInTheDocument()
        })
    })
})