import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AdminCatalogPage } from './AdminCatalogPage'

const mocks = vi.hoisted(() => ({
  getServices: vi.fn(),
  getServiceCategories: vi.fn(),
  getMedications: vi.fn(),
  getMedicationCategories: vi.fn(),
  createService: vi.fn(),
  updateService: vi.fn(),
  deleteService: vi.fn(),
  createServiceCategory: vi.fn(),
  updateServiceCategory: vi.fn(),
  deleteServiceCategory: vi.fn(),
  createMedication: vi.fn(),
  updateMedication: vi.fn(),
  deleteMedication: vi.fn(),
}))

vi.mock('../../services/catalogService', () => mocks)

const catalogData = {
  services: { ok: true, services: [{ id: 'service-1', name: 'Control', categoryId: 'service-cat-1', price: 10000 }] },
  serviceCategories: { ok: true, categories: [{ id: 'service-cat-1', name: 'Consultas', description: '' }] },
  medications: {
    ok: true,
    medications: [{
      id: 'medicine-1',
      name: 'Vacuna',
      categoryId: 'medicine-cat-1',
      categoryName: 'Inyectables',
      description: 'Dosis anual',
      price: 0,
      stock: 3,
      active: true,
    }],
  },
  medicationCategories: { ok: true, categories: [{ id: 'medicine-cat-1', name: 'Inyectables' }] },
}

describe('AdminCatalogPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getServices.mockResolvedValue(catalogData.services)
    mocks.getServiceCategories.mockResolvedValue(catalogData.serviceCategories)
    mocks.getMedications.mockResolvedValue(catalogData.medications)
    mocks.getMedicationCategories.mockResolvedValue(catalogData.medicationCategories)
    mocks.createMedication.mockResolvedValue({ ok: true, medication: catalogData.medications.medications[0] })
    mocks.updateMedication.mockResolvedValue({ ok: true, medication: catalogData.medications.medications[0] })
    mocks.deleteMedication.mockResolvedValue({ ok: true })
  })

  it('muestra la carga y las secciones de servicios y medicamentos', async () => {
    let resolveServices
    mocks.getServices.mockReturnValueOnce(new Promise((resolve) => {
      resolveServices = resolve
    }))
    render(<AdminCatalogPage />)

    expect(screen.getByRole('status')).toHaveTextContent('Cargando catálogo...')
    resolveServices(catalogData.services)

    expect(await screen.findByText('Control')).toBeInTheDocument()
    expect(screen.getByText('Vacuna')).toBeInTheDocument()
    expect(screen.getByText('Inyectables')).toBeInTheDocument()
  })

  it('muestra un error de API al cargar medicamentos', async () => {
    mocks.getMedications.mockResolvedValueOnce({
      ok: false,
      error: 'Medicamentos no disponibles',
    })
    render(<AdminCatalogPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Medicamentos no disponibles')
  })

  it('crea un medicamento con precio cero desde la sección CRUD', async () => {
    render(<AdminCatalogPage />)
    await screen.findByText('Vacuna')
    await userEvent.click(screen.getByRole('button', { name: 'Crear Medicamento' }))

    await userEvent.type(screen.getByLabelText(/Nombre/), 'Antiparasitario')
    fireEvent.change(screen.getByLabelText('Categoría'), { target: { value: 'medicine-cat-1' } })
    fireEvent.change(screen.getByLabelText(/Precio/), { target: { value: '0' } })
    fireEvent.change(screen.getByLabelText('Stock'), { target: { value: '2' } })
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(mocks.createMedication).toHaveBeenCalledWith({
      name: 'Antiparasitario',
      categoryId: 'medicine-cat-1',
      price: '0',
      stock: '2',
    })
    expect(await screen.findByText('Medicamento creado.')).toBeInTheDocument()
  })
})
