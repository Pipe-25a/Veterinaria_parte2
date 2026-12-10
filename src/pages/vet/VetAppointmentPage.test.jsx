import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { VetAppointmentPage } from './VetAppointmentPage'
import {
    getAllAppointments,
    confirmAppointment,
    cancelAppointment,
    rescheduleAppointment,
} from '../../services/appointmentService'
import { getPetById } from '../../services/petService'

vi.mock('../../services/appointmentService', () => ({
    getAllAppointments: vi.fn(),
    confirmAppointment: vi.fn(),
    cancelAppointment: vi.fn(),
    rescheduleAppointment: vi.fn(),
}))
vi.mock('../../services/petService', () => ({
    getPetById: vi.fn(),
}))

const appointment = {
    id: 1,
    petId: 7,
    petName: 'Luna',
    date: '2026-12-20',
    time: '10:00',
    type: 'Control',
    status: 'pending',
    duenoEmail: 'dueno@example.com',
}

describe('VetAppointmentPage', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        getAllAppointments.mockResolvedValue({ ok: true, appointments: [appointment] })
        getPetById.mockResolvedValue({
            ok: true,
            pet: { id: 7, name: 'Luna', species: 'dog' },
        })
        confirmAppointment.mockResolvedValue({ ok: true })
        cancelAppointment.mockResolvedValue({ ok: true })
        rescheduleAppointment.mockResolvedValue({ ok: true })
    })

    it('carga citas asíncronamente y espera la confirmación del backend', async () => {
        render(
            <MemoryRouter>
                <VetAppointmentPage />
            </MemoryRouter>,
        )

        expect(await screen.findByText('Luna')).toBeInTheDocument()
        await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }))

        await waitFor(() => {
            expect(confirmAppointment).toHaveBeenCalledWith(1)
            expect(screen.getByText('Cita confirmada.')).toBeInTheDocument()
        })
        expect(getAllAppointments).toHaveBeenCalledTimes(2)
    })

    it('muestra un error claro al reagendar cuando el horario está ocupado', async () => {
        rescheduleAppointment.mockResolvedValue({
            ok: false,
            status: 409,
            error: 'Conflicto',
        })

        render(
            <MemoryRouter>
                <VetAppointmentPage />
            </MemoryRouter>,
        )

        expect(await screen.findByText('Luna')).toBeInTheDocument()
        await userEvent.click(screen.getByRole('button', { name: 'Reagendar' }))
        await userEvent.click(screen.getByRole('button', { name: 'Guardar Cambios' }))

        expect(await screen.findByText('Ese horario ya está ocupado. Elige otro horario.')).toBeInTheDocument()
        expect(rescheduleAppointment).toHaveBeenCalledWith(1, '2026-12-20', '10:00')
    })
})
