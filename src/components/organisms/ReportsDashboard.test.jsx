import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { ReportsDashboard } from './ReportsDashboard'

const reportMocks = vi.hoisted(() => ({
  getAttentionsByPeriod: vi.fn(),
  getAttentionsByStatus: vi.fn(),
  getNewPatients: vi.fn(),
}))

vi.mock('../../services/reportService', () => reportMocks)

const reports = {
  period: { ok: true, rows: [{ id: 1, period: 'Diciembre 2026', count: 4 }] },
  status: { ok: true, rows: [{ id: 1, status: 'CONFIRMADA', count: 3 }] },
  patients: { ok: true, rows: [{ id: 1, name: 'Luna', species: 'dog', date: '2026-12-01' }] },
}

describe('ReportsDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    reportMocks.getAttentionsByPeriod.mockResolvedValue(reports.period)
    reportMocks.getAttentionsByStatus.mockResolvedValue(reports.status)
    reportMocks.getNewPatients.mockResolvedValue(reports.patients)
  })

  it('muestra la carga y luego los reportes', async () => {
    render(<ReportsDashboard title="Reportes" subtitle="Resumen" />)

    expect(screen.getByRole('status')).toHaveTextContent('Cargando reportes...')
    expect(screen.getByText('Si no seleccionas fechas, los reportes muestran los últimos 30 días.')).toBeInTheDocument()
    expect(await screen.findByText('Diciembre 2026')).toBeInTheDocument()
    expect(screen.getByText('Luna')).toBeInTheDocument()
    expect(screen.getByText('01-12-2026')).toBeInTheDocument()
  })

  it('muestra el error devuelto por un reporte', async () => {
    reportMocks.getAttentionsByStatus.mockResolvedValueOnce({
      ok: false,
      error: 'No fue posible cargar el reporte.',
    })
    render(<ReportsDashboard title="Reportes" subtitle="Resumen" />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No fue posible cargar el reporte.'
    )
    expect(screen.queryByText('Diciembre 2026')).not.toBeInTheDocument()
  })

  it('aplica fechas y estado a los tres reportes', async () => {
    render(<ReportsDashboard title="Reportes" subtitle="Resumen" />)
    await screen.findByText('Diciembre 2026')

    fireEvent.change(screen.getByLabelText('Desde'), {
      target: { value: '2026-12-01' },
    })
    fireEvent.change(screen.getByLabelText('Hasta'), {
      target: { value: '2026-12-31' },
    })
    fireEvent.change(screen.getByLabelText('Estado'), {
      target: { value: 'CONFIRMADA' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar filtros' }))

    const filters = {
      startDate: '2026-12-01',
      endDate: '2026-12-31',
      status: 'CONFIRMADA',
    }
    await waitFor(() => {
      expect(reportMocks.getAttentionsByPeriod).toHaveBeenLastCalledWith(filters)
      expect(reportMocks.getAttentionsByStatus).toHaveBeenLastCalledWith(filters)
      expect(reportMocks.getNewPatients).toHaveBeenLastCalledWith(filters)
    })
  })
})
