import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AppointmentPage } from './AppointmentPage'
import { MemoryRouter } from 'react-router-dom'
import { bookAppointment } from '../services/appointmentService'
import { getServices } from '../services/catalogService'

const petMocks = vi.hoisted(() => ({
    getMyPets: vi.fn(),
}))

// Mocks
vi.mock('../context/useAuth', () => ({
    useAuth: () => ({ user: { email: 'test@correo.com', name: 'Test' } }),
}))
vi.mock('../services/petService', () => ({
    getMyPets: petMocks.getMyPets,
}))
vi.mock('../services/catalogService', () => ({
    getServices: vi.fn(async () => ({
        ok: true,
        services: [{ id: 12, name: 'Control', categoryName: 'Consultas', price: 15000 }],
    })),
}))
vi.mock('../services/appointmentService', () => ({
    bookAppointment: vi.fn(async () => ({
        ok: true,
        appointment: { id: 1, code: 'CIT-001' },
    })),
}))

// Fecha futura (hoy + 7 días) para que no falle por validación de fecha pasada
const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10)

const fillAndSubmit = async () => {
    await userEvent.type(screen.getByLabelText(/Nombre de la mascota/i), 'Firulais')
    await userEvent.selectOptions(screen.getByLabelText(/Especie/i), 'Perro')
    await userEvent.type(screen.getByLabelText(/Fecha de la cita/i), futureDate)
    await userEvent.type(screen.getByLabelText(/Hora de la cita/i), '10:00')
    await userEvent.selectOptions(screen.getByLabelText(/Servicio/i), '12')
    await userEvent.click(screen.getByRole('button', { name: /Agendar Cita/i }))
}

describe('AppointmentPage', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        petMocks.getMyPets.mockResolvedValue({
            ok: true,
            pets: [{ id: 99, name: 'Firulais', species: 'dog' }],
        })
    })

    it('usa la mascota registrada y agenda la cita correctamente', async () => {
        render(<MemoryRouter><AppointmentPage /></MemoryRouter>)

        await fillAndSubmit()

        await waitFor(() => {
            expect(screen.getByText(/Cita agendada para Firulais/i)).toBeInTheDocument()
        })
        expect(screen.getByText(/Comprobante: CIT-001/i)).toBeInTheDocument()
        expect(screen.getByLabelText(/Nombre de la mascota/i)).toHaveValue('')
        expect(bookAppointment).toHaveBeenCalledWith(
            expect.objectContaining({ serviceId: 12, type: 'Control' }),
        )
    })

    it('no crea una mascota automáticamente si no existe', async () => {
        petMocks.getMyPets.mockResolvedValueOnce({ ok: true, pets: [] })
        render(<MemoryRouter><AppointmentPage /></MemoryRouter>)

        await fillAndSubmit()

        expect(await screen.findByText(/Regístrala primero en Mis Mascotas/)).toBeInTheDocument()
        expect(bookAppointment).not.toHaveBeenCalled()
    })

    it('no agenda una mascota ambigua con nombre y especie repetidos', async () => {
        petMocks.getMyPets.mockResolvedValueOnce({
            ok: true,
            pets: [
                { id: 99, name: 'Firulais', species: 'dog' },
                { id: 100, name: 'firulais', species: 'Perro' },
            ],
        })
        render(<MemoryRouter><AppointmentPage /></MemoryRouter>)

        await fillAndSubmit()

        expect(await screen.findByText(/Hay varias mascotas con ese nombre y especie/)).toBeInTheDocument()
        expect(bookAppointment).not.toHaveBeenCalled()
    })

    it('muestra un mensaje claro cuando el horario está ocupado (409)', async () => {
        bookAppointment.mockResolvedValueOnce({
            ok: false,
            status: 409,
            error: 'Conflicto',
        })
        render(<MemoryRouter><AppointmentPage /></MemoryRouter>)

        await fillAndSubmit()

        await waitFor(() => {
            expect(screen.getByText(/Ese horario ya está ocupado/i)).toBeInTheDocument()
        })
        expect(screen.queryByText(/Cita agendada para/i)).not.toBeInTheDocument()
    })

    it('muestra el error y deshabilita el formulario si no carga el catálogo', async () => {
        getServices.mockResolvedValueOnce({
            ok: false,
            error: 'No fue posible contactar la API.',
        })
        render(<MemoryRouter><AppointmentPage /></MemoryRouter>)

        expect(await screen.findByText('No fue posible contactar la API.')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /Agendar Cita/i })).toBeDisabled()
    })
})