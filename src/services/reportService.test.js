import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./api', async (importOriginal) => {
    const original = await importOriginal()
    return {
        ...original,
        api: { get: vi.fn() },
    }
})

import { api } from './api'
import {
    getAttentionsByPeriod,
    getAttentionsByStatus,
    getNewPatients,
} from './reportService'

beforeEach(() => {
    vi.clearAllMocks()
})

describe('reportService', () => {
    it('consulta los tres reportes y aplica filtros de fecha y estado', async () => {
        api.get
            .mockResolvedValueOnce({ data: [{ period: '2026-12', count: 12 }] })
            .mockResolvedValueOnce({ data: [{ status: 'confirmed', count: 8 }] })
            .mockResolvedValueOnce({
                data: [{ id: 4, name: 'Luna', createdAt: '2026-12-05', species: 'Gato' }],
            })

        const filters = {
            startDate: '2026-12-01',
            endDate: '2026-12-31',
            status: 'confirmed',
        }
        const [period, status, patients] = await Promise.all([
            getAttentionsByPeriod(filters),
            getAttentionsByStatus(filters),
            getNewPatients(filters),
        ])

        expect(api.get).toHaveBeenNthCalledWith(1, '/reports/attentions/by-period', {
            params: { from: '2026-12-01', to: '2026-12-31', status: 'confirmed' },
        })
        expect(api.get).toHaveBeenNthCalledWith(2, '/reports/attentions/by-status', {
            params: { from: '2026-12-01', to: '2026-12-31', status: 'confirmed' },
        })
        expect(api.get).toHaveBeenNthCalledWith(3, '/reports/new-patients', {
            params: { from: '2026-12-01', to: '2026-12-31', status: 'confirmed' },
        })
        expect(period.rows[0]).toEqual({ id: '2026-12', period: '2026-12', count: 12 })
        expect(status.rows[0]).toEqual({ id: 'confirmed', status: 'confirmed', count: 8 })
        expect(patients.rows[0]).toEqual({
            id: 4,
            name: 'Luna',
            date: '2026-12-05',
            species: 'Gato',
        })
    })

    it('usa un rango de fechas por defecto si no hay filtros', async () => {
        api.get.mockResolvedValue({ data: [] })

        await getNewPatients({ startDate: '', endDate: '', status: '' })

        expect(api.get).toHaveBeenCalledWith('/reports/new-patients', {
            params: { from: expect.any(String), to: expect.any(String) },
        })
    })

    it('rechaza respuestas que no contienen una lista', async () => {
        api.get.mockResolvedValue({ data: { total: 3 } })

        const result = await getAttentionsByPeriod({})

        expect(result).toEqual({
            ok: false,
            error: 'La API devolvió un formato de reporte inválido.',
        })
    })

    it('devuelve el detalle de errores HTTP de reportes', async () => {
        api.get.mockRejectedValue({
            response: { status: 409, data: { message: 'El período no es válido' } },
        })

        await expect(getAttentionsByStatus({ status: 'pending' })).resolves.toEqual({
            ok: false,
            error: 'El período no es válido',
            status: 409,
        })
    })
})
