import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { VetHistoryPage } from './VetHistoryPage'

vi.mock('../../services/vetService', () => ({
    getVetHistory: vi.fn(),
    getVetRecords: vi.fn(),
    createVetHistory: vi.fn(),
}))

import {
    createVetHistory,
    getVetHistory,
    getVetRecords,
} from '../../services/vetService'

const pet = {
    id: 7,
    pet: 'Rex',
    species: 'Perro',
    dueno: 'Juan Pérez',
}

describe('VetHistoryPage', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        getVetHistory.mockResolvedValue({ ok: true, history: [] })
        getVetRecords.mockResolvedValue({ ok: true, records: [pet] })
    })

    it('carga y muestra el historial desde el servicio', async () => {
        getVetHistory.mockResolvedValue({
            ok: true,
            history: [{
                id: 21,
                petId: 7,
                type: 'Consulta',
                date: '2026-10-25',
                diagnosis: 'Control general',
            }],
        })

        render(<VetHistoryPage />)

        expect(await screen.findByText('Control general')).toBeInTheDocument()
        expect(screen.getByText('Juan Pérez')).toBeInTheDocument()
    })

    it('guarda una atención con la mascota y actualiza la lista', async () => {
        const user = userEvent.setup()
        createVetHistory.mockResolvedValue({ ok: true, attention: { id: 22 } })
        getVetHistory
            .mockResolvedValueOnce({ ok: true, history: [] })
            .mockResolvedValueOnce({
                ok: true,
                history: [{
                    id: 22,
                    petId: 7,
                    type: 'Consulta',
                    date: '2026-10-25',
                    diagnosis: 'Control anual',
                }],
            })

        render(<VetHistoryPage />)
        await user.selectOptions(await screen.findByLabelText(/^Mascota/), '7')
        await user.selectOptions(screen.getByLabelText(/^Tipo de atención/), 'Consulta')
        await user.type(screen.getByLabelText(/^Diagnóstico/), 'Control anual')
        await user.click(screen.getByRole('button', { name: 'Guardar en historial' }))

        await waitFor(() => {
            expect(createVetHistory).toHaveBeenCalledWith({
                petId: 7,
                type: 'Consulta',
                diagnosis: 'Control anual',
                treatment: '',
            })
        })
        expect(await screen.findByText('Atención registrada correctamente.')).toBeInTheDocument()
        expect(screen.getByText('Control anual')).toBeInTheDocument()
        expect(getVetHistory).toHaveBeenCalledTimes(2)
    })

    it('muestra el error 409 recibido al guardar', async () => {
        const user = userEvent.setup()
        createVetHistory.mockResolvedValue({
            ok: false,
            error: 'Ese horario ya está ocupado.',
            status: 409,
        })

        render(<VetHistoryPage />)
        await user.selectOptions(await screen.findByLabelText(/^Mascota/), '7')
        await user.selectOptions(screen.getByLabelText(/^Tipo de atención/), 'Consulta')
        await user.type(screen.getByLabelText(/^Diagnóstico/), 'Revisión')
        await user.click(screen.getByRole('button', { name: 'Guardar en historial' }))

        expect(await screen.findByRole('alert')).toHaveTextContent('Ese horario ya está ocupado.')
        expect(getVetHistory).toHaveBeenCalledTimes(1)
        expect(screen.getByText('Historial de atenciones')).toBeInTheDocument()
        expect(screen.getByText('No hay registros.')).toBeInTheDocument()
    })

    it('exige diagnóstico antes de enviar la atención', async () => {
        const user = userEvent.setup()
        render(<VetHistoryPage />)
        await user.selectOptions(await screen.findByLabelText(/^Mascota/), '7')
        await user.selectOptions(screen.getByLabelText(/^Tipo de atención/), 'Consulta')
        await user.click(screen.getByRole('button', { name: 'Guardar en historial' }))

        expect(await screen.findByText('El diagnóstico es obligatorio')).toBeInTheDocument()
        expect(createVetHistory).not.toHaveBeenCalled()
    })
})
