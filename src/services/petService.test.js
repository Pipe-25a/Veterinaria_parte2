import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('./api', async (importOriginal) => {
  const original = await importOriginal()
  return {
    ...original,
    api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
  }
})

import { api } from './api'
import { getMyPets, getPetById, addPet, updatePet, deletePet } from './petService'

beforeEach(() => {
  vi.clearAllMocks()
})

describe('petService', () => {
  it('lista las mascotas y normaliza los campos del backend', async () => {
    api.get.mockResolvedValue({
      data: [{ idPet: 1, name: 'Firulais', species: 'Perro', breed: 'Mestizo', age: 3 }],
    })
    const result = await getMyPets()
    expect(api.get).toHaveBeenCalledWith('/pets')
    expect(result.ok).toBe(true)
    expect(result.pets[0]).toEqual({
      id: 1,
      ownerId: null,
      name: 'Firulais',
      species: 'Perro',
      breed: 'Mestizo',
      age: 3,
    })
  })

  it('obtiene una mascota por id', async () => {
    api.get.mockResolvedValue({ data: { id: 2, name: 'Michi', species: 'Gato' } })
    const result = await getPetById(2)
    expect(api.get).toHaveBeenCalledWith('/pets/2')
    expect(result.pet.name).toBe('Michi')
  })

  it('devuelve 404 cuando la mascota no existe', async () => {
    api.get.mockRejectedValue({
      response: { status: 404, data: { message: 'Mascota no encontrada' } },
    })
    const result = await getPetById(99)
    expect(result.ok).toBe(false)
    expect(result.status).toBe(404)
    expect(result.error).toBe('Mascota no encontrada')
  })

  it('agrega una mascota sin enviar el dueño', async () => {
    api.post.mockResolvedValue({
      data: { id: 5, name: 'Firulais', species: 'Perro', breed: '', age: 3 },
    })
    const result = await addPet({ name: ' Firulais ', species: 'Perro', age: 3 })
    const [url, body] = api.post.mock.calls[0]
    expect(url).toBe('/pets')
    expect(body).toEqual({ name: 'Firulais', species: 'Perro', breed: '', age: 3 })
    expect(body).not.toHaveProperty('duenoEmail')
    expect(result.ok).toBe(true)
    expect(result.pet.id).toBe(5)
  })

  it('valida nombre y especie sin llamar a la API', async () => {
    const result = await addPet({ name: '  ', species: '' })
    expect(result.ok).toBe(false)
    expect(result.error).toBe('El nombre y la especie son obligatorios')
    expect(api.post).not.toHaveBeenCalled()
  })

  it('valida la edad sin llamar a la API', async () => {
    const empty = await addPet({ name: 'Firu', species: 'Perro', age: '' })
    const negative = await addPet({ name: 'Firu', species: 'Perro', age: -1 })
    expect(empty.ok).toBe(false)
    expect(negative.error).toBe('La edad debe ser un número válido')
    expect(api.post).not.toHaveBeenCalled()
  })

  it('muestra el mensaje del backend si la mascota está duplicada (409)', async () => {
    api.post.mockRejectedValue({
      response: { status: 409, data: { message: 'Ya tienes una mascota con ese nombre y especie' } },
    })
    const result = await addPet({ name: 'Firulais', species: 'Perro', age: 3 })
    expect(result.ok).toBe(false)
    expect(result.status).toBe(409)
    expect(result.error).toMatch(/Ya tienes una mascota/)
  })

  it('actualiza una mascota sin incluir el dueño en el body', async () => {
    api.put.mockResolvedValue({
      data: {
        idPet: 'pet-5',
        ownerId: 'owner-1',
        name: 'Firulais',
        species: 'Perro',
        breed: 'Mestizo',
        age: 4,
      },
    })

    const result = await updatePet('pet-5', {
      name: ' Firulais ',
      species: 'Perro',
      breed: ' Mestizo ',
      age: '4',
    })

    expect(api.put).toHaveBeenCalledWith('/pets/pet-5', {
      name: 'Firulais',
      species: 'Perro',
      breed: 'Mestizo',
      age: 4,
    })
    expect(result).toMatchObject({
      ok: true,
      pet: { id: 'pet-5', ownerId: 'owner-1', age: 4 },
    })
  })

  it('valida los datos al actualizar una mascota', async () => {
    const result = await updatePet('pet-5', { name: '', species: 'Perro' })

    expect(result.ok).toBe(false)
    expect(api.put).not.toHaveBeenCalled()
  })

  it('elimina una mascota por su id', async () => {
    api.delete.mockResolvedValue({})

    await expect(deletePet('pet-5')).resolves.toEqual({ ok: true })
    expect(api.delete).toHaveBeenCalledWith('/pets/pet-5')
  })
})