import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { VetReportsPage } from './VetReportsPage'

const mocks = vi.hoisted(() => ({
  getAttentionsByPeriod: vi.fn(),
  getAttentionsByStatus: vi.fn(),
  getNewPatients: vi.fn(),
}))

vi.mock('../../services/reportService', () => mocks)

describe('VetReportsPage', () => {
  it('renderiza los reportes veterinarios al terminar la carga', async () => {
    mocks.getAttentionsByPeriod.mockResolvedValue({ ok: true, rows: [] })
    mocks.getAttentionsByStatus.mockResolvedValue({ ok: true, rows: [] })
    mocks.getNewPatients.mockResolvedValue({ ok: true, rows: [] })
    render(<VetReportsPage />)

    expect(await screen.findByRole('heading', { name: 'Reportes veterinarios' })).toBeInTheDocument()
    expect(await screen.findByText('No hay atenciones en este período.')).toBeInTheDocument()
  })

  it('muestra errores de API', async () => {
    mocks.getAttentionsByPeriod.mockResolvedValue({ ok: true, rows: [] })
    mocks.getAttentionsByStatus.mockResolvedValue({ ok: false, error: 'Sin acceso al reporte' })
    mocks.getNewPatients.mockResolvedValue({ ok: true, rows: [] })
    render(<VetReportsPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Sin acceso al reporte')
  })
})
