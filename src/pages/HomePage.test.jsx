import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

const catalogMocks = vi.hoisted(() => ({
  getServices: vi.fn(),
  getServiceCategories: vi.fn(),
}))

vi.mock('../services/catalogService', () => catalogMocks)
vi.mock('../components/templates/MainLayout', () => ({
  MainLayout: ({ children }) => children,
}))

import { HomePage } from './HomePage'

const renderHomePage = () => render(
  <MemoryRouter>
    <HomePage />
  </MemoryRouter>,
)

describe('HomePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('carga servicios y categorías en paralelo, asigna categoría y ordena por categoría y nombre', async () => {
    catalogMocks.getServices.mockResolvedValue({
      ok: true,
      services: [
        { id: 's-1', categoryId: 'consultas', name: 'Zeta', description: '', price: 10000 },
        { id: 's-2', categoryId: 'consultas', name: 'Alfa', description: '', price: 15000 },
        { id: 's-3', categoryId: 'missing', name: 'Baño', description: '', price: null },
      ],
    })
    catalogMocks.getServiceCategories.mockResolvedValue({
      ok: true,
      categories: [{ id: 'consultas', name: 'Consultas' }],
    })

    renderHomePage()

    expect(catalogMocks.getServices).toHaveBeenCalledOnce()
    expect(catalogMocks.getServiceCategories).toHaveBeenCalledOnce()
    await screen.findByText('Alfa')
    const table = screen.getByRole('table')
    const rows = within(table).getAllByRole('row')
    expect(rows.slice(1).map((row) => row.textContent)).toEqual([
      'ConsultasAlfa$15.000',
      'ConsultasZeta$10.000',
      'Sin categoríaBañoConsultar',
    ])
  })

  it('mantiene el mensaje cuando no hay servicios', async () => {
    catalogMocks.getServices.mockResolvedValue({ ok: true, services: [] })
    catalogMocks.getServiceCategories.mockResolvedValue({ ok: true, categories: [] })

    renderHomePage()

    expect(await screen.findByText('No hay servicios disponibles')).toBeInTheDocument()
  })

  it('muestra el error de API devuelto por el servicio', async () => {
    catalogMocks.getServices.mockResolvedValue({ ok: false, error: 'API no disponible' })
    catalogMocks.getServiceCategories.mockResolvedValue({ ok: true, categories: [] })

    renderHomePage()

    expect(await screen.findByRole('alert')).toHaveTextContent('API no disponible')
  })
})
