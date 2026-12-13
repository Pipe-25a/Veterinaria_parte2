import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AdminReportsPage } from './AdminReportsPage'

const mocks = vi.hoisted(() => ({
  getAttentionsByPeriod: vi.fn(),
  getAttentionsByStatus: vi.fn(),
  getNewPatients: vi.fn(),
}))

vi.mock('../../services/reportService', () => mocks)

describe('AdminReportsPage', () => {
  it('carga los reportes y aplica filtros al servicio', async () => {
    mocks.getAttentionsByPeriod.mockResolvedValue({
      ok: true,
      rows: [{ id: 1, period: 'Diciembre 2026', count: 2 }],
    })
    mocks.getAttentionsByStatus.mockResolvedValue({ ok: true, rows: [] })
    mocks.getNewPatients.mockResolvedValue({ ok: true, rows: [] })
    render(<AdminReportsPage />)

    expect(await screen.findByRole('heading', { name: 'Reportes de la clínica' })).toBeInTheDocument()
    expect(await screen.findByText('Diciembre 2026')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Estado'), { target: { value: 'PENDIENTE' } })
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar filtros' }))

    await waitFor(() => {
      expect(mocks.getAttentionsByPeriod).toHaveBeenLastCalledWith({
        startDate: '',
        endDate: '',
        status: 'PENDIENTE',
      })
    })
  })

  it('muestra errores de API', async () => {
    mocks.getAttentionsByPeriod.mockResolvedValue({ ok: false, error: 'Reporte no disponible' })
    mocks.getAttentionsByStatus.mockResolvedValue({ ok: true, rows: [] })
    mocks.getNewPatients.mockResolvedValue({ ok: true, rows: [] })
    render(<AdminReportsPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Reporte no disponible')
  })
})
