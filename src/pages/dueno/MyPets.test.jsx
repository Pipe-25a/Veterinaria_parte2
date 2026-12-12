import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MyPets } from './MyPets'

const mocks = vi.hoisted(() => ({
  getMyPets: vi.fn(),
  addPet: vi.fn(),
  updatePet: vi.fn(),
  deletePet: vi.fn(),
  user: { id: 'owner-1', role: 'dueno' },
}))

vi.mock('../../services/petService', () => ({
  getMyPets: mocks.getMyPets,
  addPet: mocks.addPet,
  updatePet: mocks.updatePet,
  deletePet: mocks.deletePet,
}))

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ user: mocks.user }),
}))

const luna = {
  id: 'pet-1',
  ownerId: 'owner-1',
  name: 'Luna',
  species: 'Perro',
  breed: 'Mestiza',
  age: 4,
}

describe('MyPets', () => {
  beforeEach(() => {
    mocks.getMyPets.mockReset().mockResolvedValue({ ok: true, pets: [luna] })
    mocks.addPet.mockReset().mockResolvedValue({ ok: true, pet: { ...luna, id: 'pet-2' } })
    mocks.updatePet.mockReset().mockResolvedValue({ ok: true, pet: luna })
    mocks.deletePet.mockReset().mockResolvedValue({ ok: true })
  })

  it('muestra la carga y luego solo las mascotas del dueño', async () => {
    let resolvePets
    mocks.getMyPets.mockReturnValueOnce(new Promise((resolve) => {
      resolvePets = resolve
    }))
    render(<MyPets />)

    expect(screen.getByRole('status')).toHaveTextContent('Cargando mascotas...')
    await act(async () => {
      resolvePets({
        ok: true,
        pets: [luna, { ...luna, id: 'pet-2', ownerId: 'owner-2', name: 'Michi' }],
      })
    })

    expect(await screen.findByText('Luna')).toBeInTheDocument()
    expect(screen.queryByText('Michi')).not.toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('filtrar las mascotas')
  })

  it('muestra un error de API al cargar las mascotas', async () => {
    mocks.getMyPets.mockResolvedValueOnce({
      ok: false,
      error: 'No fue posible contactar la API.',
    })
    render(<MyPets />)

    expect(await screen.findByRole('alert')).toHaveTextContent('No fue posible contactar la API.')
  })

  it('agrega una mascota y permite editarla y eliminarla', async () => {
    const newPet = { ...luna, id: 'pet-2', name: 'Michi', age: 0 }
    mocks.getMyPets
      .mockResolvedValueOnce({ ok: true, pets: [luna] })
      .mockResolvedValueOnce({ ok: true, pets: [luna, newPet] })
    mocks.addPet.mockResolvedValueOnce({ ok: true, pet: newPet })
    render(<MyPets />)

    await screen.findByText('Luna')
    await userEvent.click(screen.getByRole('button', { name: 'Agregar Mascota' }))
    fireEvent.change(screen.getByLabelText(/Nombre/), { target: { value: 'Michi' } })
    fireEvent.change(screen.getByLabelText(/Especie/), { target: { value: 'Gato' } })
    fireEvent.change(screen.getByLabelText(/Raza/), { target: { value: 'Doméstico' } })
    fireEvent.change(screen.getByLabelText(/Edad/), { target: { value: '0' } })
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(await screen.findByText('Mascota agregada.')).toBeInTheDocument()
    expect(mocks.addPet).toHaveBeenCalledWith({
      name: 'Michi',
      species: 'Gato',
      breed: 'Doméstico',
      age: '0',
    })

    await userEvent.click(screen.getAllByRole('button', { name: 'Editar' })[0])
    fireEvent.change(screen.getByLabelText(/Nombre/), { target: { value: 'Luna actualizada' } })
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(mocks.updatePet).toHaveBeenCalledWith('pet-1', expect.objectContaining({ name: 'Luna actualizada' }))

    await userEvent.click(screen.getAllByRole('button', { name: 'Eliminar' })[0])
    await userEvent.click(screen.getByRole('button', { name: 'Sí, eliminar' }))
    expect(mocks.deletePet).toHaveBeenCalledWith('pet-1')
  })
})
