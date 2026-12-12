import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { VetRecordsPage } from './VetRecordsPage'

const mocks = vi.hoisted(() => ({
  getVetRecords: vi.fn(),
}))

vi.mock('../../services/vetService', () => mocks)

describe('VetRecordsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getVetRecords.mockResolvedValue({
      ok: true,
      records: [{
        id: 'pet-1',
        pet: 'Luna',
        species: 'Perro',
        dueno: 'Ana',
        breed: 'Mestiza',
        age: 4,
        condition: 'Estable',
        lastAttention: null,
      }],
    })
  })

  it('muestra la carga y luego las fichas veterinarias', async () => {
    let resolveRecords
    mocks.getVetRecords.mockReturnValueOnce(new Promise((resolve) => {
      resolveRecords = resolve
    }))
    render(<VetRecordsPage />)

    expect(screen.getByRole('status')).toHaveTextContent('Cargando fichas clínicas...')
    resolveRecords({ ok: true, records: [{ id: 'pet-1', pet: 'Luna', species: 'Perro' }] })

    expect(await screen.findByText('Luna')).toBeInTheDocument()
  })

  it('muestra el error de API', async () => {
    mocks.getVetRecords.mockResolvedValueOnce({ ok: false, error: 'Fichas no disponibles' })
    render(<VetRecordsPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Fichas no disponibles')
  })
})
