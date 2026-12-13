import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { VetAppointmentPage } from './VetAppointmentPage'
import {
    getAllAppointments,
    confirmAppointment,
    cancelAppointment,
    rescheduleAppointment,
} from '../../services/appointmentService'
import { getPets } from '../../services/petService'

vi.mock('../../services/appointmentService', () => ({
    getAllAppointments: vi.fn(),
    confirmAppointment: vi.fn(),
    cancelAppointment: vi.fn(),
    rescheduleAppointment: vi.fn(),
    getFriendlyAppointmentError: (result) => result.status === 409
        ? 'Ese horario ya está ocupado. Elige otro horario.'
        : result.error,
}))
vi.mock('../../services/petService', () => ({
    getPets: vi.fn(),
}))

const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
futureDate.setMinutes(futureDate.getMinutes() - futureDate.getTimezoneOffset())
const futureDateString = futureDate.toISOString().slice(0, 10)

const appointment = {
    id: 1,
    petId: 7,
    petName: 'Luna',
    date: futureDateString,
    time: '10:00',
    type: 'Control',
    status: 'pending',
    duenoEmail: 'dueno@example.com',
}

describe('VetAppointmentPage', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        getAllAppointments.mockResolvedValue({ ok: true, appointments: [appointment] })
        getPets.mockResolvedValue({
            ok: true,
            pets: [{ id: 7, name: 'Luna', species: 'dog' }],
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
        expect(getPets).toHaveBeenCalledTimes(2)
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
        expect(rescheduleAppointment).toHaveBeenCalledWith(1, futureDateString, '10:00')
    })

    it('asocia varias citas de la misma mascota con una sola carga de mascotas', async () => {
        getAllAppointments.mockResolvedValueOnce({
            ok: true,
            appointments: [
                appointment,
                { ...appointment, id: 2, date: futureDateString },
            ],
        })

        render(
            <MemoryRouter>
                <VetAppointmentPage />
            </MemoryRouter>,
        )

        expect(await screen.findAllByText('Luna')).toHaveLength(2)
        expect(getPets).toHaveBeenCalledTimes(1)
    })

    it('no bloquea el éxito de la acción si falla la carga complementaria de mascotas', async () => {
        getPets.mockResolvedValueOnce({ ok: false, error: 'Pets unavailable' })
        render(
            <MemoryRouter>
                <VetAppointmentPage />
            </MemoryRouter>,
        )

        expect(await screen.findByText('Luna')).toBeInTheDocument()
        expect(await screen.findByRole('alert')).toHaveTextContent('No fue posible cargar las mascotas')
        await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }))

        expect(await screen.findByText('Cita confirmada.')).toBeInTheDocument()
        expect(confirmAppointment).toHaveBeenCalledWith(1)
    })

    it('rechaza una fecha pasada dentro del modal y no llama al backend', async () => {
        render(
            <MemoryRouter>
                <VetAppointmentPage />
            </MemoryRouter>,
        )

        await screen.findByText('Luna')
        await userEvent.click(screen.getByRole('button', { name: 'Reagendar' }))
        const dateInput = screen.getByLabelText(/Nueva fecha/)
        const today = new Date()
        today.setMinutes(today.getMinutes() - today.getTimezoneOffset())
        expect(dateInput).toHaveAttribute('min', today.toISOString().slice(0, 10))
        fireEvent.change(dateInput, { target: { value: '2000-01-01' } })
        await userEvent.click(screen.getByRole('button', { name: 'Guardar Cambios' }))

        expect(rescheduleAppointment).not.toHaveBeenCalled()
    })
})
