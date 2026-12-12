import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Services } from './Services'

const mocks = vi.hoisted(() => ({
  getServices: vi.fn(),
  getServiceCategories: vi.fn(),
  getMedications: vi.fn(),
  getMedicationCategories: vi.fn(),
}))

vi.mock('../../services/catalogService', () => mocks)

describe('Services', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getServices.mockResolvedValue({
      ok: true,
      services: [
        { id: 's1', name: 'Control', description: 'Consulta general', categoryId: 'c1', categoryName: 'Consultas', price: 10000, featured: true },
        { id: 's2', name: 'Vacunación', description: 'Vacuna anual', categoryId: 'c1', categoryName: 'Consultas', price: 15000, featured: false },
      ],
    })
    mocks.getServiceCategories.mockResolvedValue({
      ok: true,
      categories: [{ id: 'c1', name: 'Consultas' }],
    })
    mocks.getMedications.mockResolvedValue({
      ok: true,
      medications: [{
        id: 'm1',
        name: 'Vacuna',
        description: 'Dosis anual',
        categoryId: 'mc1',
        categoryName: 'Inyectables',
        price: 5000,
        stock: 3,
      }],
    })
    mocks.getMedicationCategories.mockResolvedValue({
      ok: true,
      categories: [{ id: 'mc1', name: 'Inyectables' }],
    })
  })

  it('muestra la carga y los servicios y medicamentos', async () => {
    let resolveServices
    mocks.getServices.mockReturnValueOnce(new Promise((resolve) => {
      resolveServices = resolve
    }))
    render(<Services />)

    expect(screen.getByRole('status')).toHaveTextContent('Cargando servicios...')
    resolveServices({
      ok: true,
      services: [{ id: 's1', name: 'Control', description: 'Consulta general', categoryId: 'c1', price: 10000, featured: true }],
    })

    expect(await screen.findAllByText('Control')).toHaveLength(2)
    expect(screen.getByText('Vacuna')).toBeInTheDocument()
  })

  it('muestra errores de API', async () => {
    mocks.getServices.mockResolvedValueOnce({ ok: false, error: 'Servicios no disponibles' })
    render(<Services />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Servicios no disponibles')
  })

  it('filtra los servicios por búsqueda', async () => {
    render(<Services />)
    await screen.findByText('Vacuna')

    fireEvent.change(screen.getByLabelText('Buscar servicio'), { target: { value: 'Control' } })

    const allServices = screen.getByRole('heading', { name: 'Todos los servicios' }).closest('section')
    expect(within(allServices).getByText('Control')).toBeInTheDocument()
    expect(within(allServices).queryByText('Vacunación')).not.toBeInTheDocument()
  })
})
