import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from './api'
import {
    createVetHistory,
    getVetHistory,
    getVetRecords,
    updateVetHistory,
} from './vetService'

vi.mock('./api', async (importOriginal) => {
    const actual = await importOriginal()
    return {
        ...actual,
        api: {
            get: vi.fn(),
            post: vi.fn(),
            put: vi.fn(),
        },
    }
})

describe('vetService', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('normaliza el historial y propaga 403 con el mensaje esperado', async () => {
        api.get.mockResolvedValueOnce({
            data: [{
                id: 21,
                petId: 7,
                type: 'Consulta',
                date: '2026-10-25',
                diagnosis: 'Control general',
            }],
        })

        await expect(getVetHistory()).resolves.toEqual({
            ok: true,
            history: [{
                id: 21,
                petId: 7,
                pet: '',
                species: '',
                dueno: '',
                type: 'Consulta',
                date: '2026-10-25',
                vet: '',
                diagnosis: 'Control general',
                treatment: '',
                condition: '',
                notes: '',
            }],
        })

        api.get.mockRejectedValueOnce({
            response: { status: 403, data: {} },
        })
        await expect(getVetHistory()).resolves.toMatchObject({
            ok: false,
            error: 'No tienes permiso para realizar esta acción.',
            status: 403,
        })
    })

    it('envía una atención sin datos de dueño y normaliza la respuesta', async () => {
        api.post.mockResolvedValueOnce({
            data: {
                id: 22,
                petId: 7,
                type: 'Vacunación',
                date: '2026-10-25',
            },
        })

        await expect(createVetHistory({
            petId: 7,
            type: 'Vacunación',
            date: '2026-10-25',
            diagnosis: '  Control  ',
            treatment: '',
            dueno: 'No enviar',
        })).resolves.toMatchObject({
            ok: true,
            attention: {
                id: 22,
                petId: 7,
                type: 'Vacunación',
                date: '2026-10-25',
            },
        })
        expect(api.post).toHaveBeenCalledWith('/attentions', {
            petId: 7,
            type: 'Vacunación',
            date: '2026-10-25',
            diagnosis: 'Control',
            treatment: '',
        })
    })

    it('actualiza una atención usando su identificador', async () => {
        api.put.mockResolvedValueOnce({
            data: {
                id: 22,
                petId: 7,
                type: 'Consulta',
                date: '2026-10-25',
            },
        })

        await expect(updateVetHistory(22, {
            petId: 7,
            type: 'Consulta',
            date: '2026-10-25',
        })).resolves.toMatchObject({
            ok: true,
            attention: {
                id: 22,
                petId: 7,
                type: 'Consulta',
            },
        })
        expect(api.put).toHaveBeenCalledWith('/attentions/22', {
            petId: 7,
            type: 'Consulta',
            date: '2026-10-25',
            diagnosis: '',
            treatment: '',
        })
    })

    it('enriquece las fichas de mascotas con su atención más reciente', async () => {
        api.get
            .mockResolvedValueOnce({
                data: [{ id: 7, name: 'Rex', species: 'Perro', breed: 'Mestizo' }],
            })
            .mockResolvedValueOnce({
                data: [
                    { id: 30, petId: 7, date: '2026-10-25', diagnosis: 'Reciente' },
                    { id: 29, petId: 7, date: '2026-09-10', diagnosis: 'Anterior' },
                ],
            })

        await expect(getVetRecords()).resolves.toMatchObject({
            ok: true,
            records: [{
                id: 7,
                pet: 'Rex',
                species: 'Perro',
                breed: 'Mestizo',
                lastAttention: {
                    id: 30,
                    diagnosis: 'Reciente',
                },
            }],
        })
    })
})
