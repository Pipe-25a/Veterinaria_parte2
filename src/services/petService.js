import { api, obtenerMensajeError } from './api'

// Respuesta del backend -> forma que usan las páginas.
// Si los nombres de campos del backend difieren, se ajusta SOLO aquí.
export const normalizePet = (raw) => {
  if (!raw || typeof raw !== 'object') return null
  return {
    id: raw.id ?? raw.idPet,
    ownerId: raw.ownerId ?? raw.owner?.idUser ?? null,
    name: raw.name ?? raw.nombre ?? '',
    species: raw.species ?? raw.especie ?? '',
    breed: raw.breed ?? raw.raza ?? '',
    age: raw.age ?? raw.edad ?? 0,
  }
}

const fail = (error) => ({
  ok: false,
  error: obtenerMensajeError(error),
  status: error.response?.status,
})

const toPetRequest = ({ name, species, breed = '', age = 0 } = {}) => {
  if (!name?.trim() || !species) {
    return { ok: false, error: 'El nombre y la especie son obligatorios' }
  }

  const ageNum = Number(age)
  if (age === '' || Number.isNaN(ageNum) || ageNum < 0) {
    return { ok: false, error: 'La edad debe ser un número válido' }
  }

  return {
    ok: true,
    data: {
      name: name.trim(),
      species,
      breed: breed.trim(),
      age: ageNum,
    },
  }
}

// TODO(backend): PetController debe asignar owner desde el JWT y filtrar GET/PUT/DELETE por dueño.
export const getMyPets = async () => {
  try {
    const { data } = await api.get('/pets')
    return { ok: true, pets: data.map(normalizePet) }
  } catch (error) {
    return fail(error)
  }
}

export const getPetById = async (id) => {
  try {
    const { data } = await api.get(`/pets/${id}`)
    const pet = normalizePet(data)
    return { ok: true, pet, mascota: pet }
  } catch (error) {
    return fail(error)
  }
}

export const addPet = async (pet) => {
  const request = toPetRequest(pet)
  if (!request.ok) return request

  try {
    // El dueño no se envía en el body.
    const { data } = await api.post('/pets', request.data)
    const createdPet = normalizePet(data)
    return { ok: true, pet: createdPet, mascota: createdPet }
  } catch (error) {
    return fail(error)
  }
}

export const updatePet = async (id, pet) => {
  if (!id) return { ok: false, error: 'El identificador de la mascota es obligatorio' }
  const request = toPetRequest(pet)
  if (!request.ok) return request

  try {
    // El dueño no se envía en el body.
    const { data } = await api.put(`/pets/${id}`, request.data)
    const updatedPet = normalizePet(data)
    return { ok: true, pet: updatedPet, mascota: updatedPet }
  } catch (error) {
    return fail(error)
  }
}

export const deletePet = async (id) => {
  if (!id) return { ok: false, error: 'El identificador de la mascota es obligatorio' }
  try {
    await api.delete(`/pets/${id}`)
    return { ok: true }
  } catch (error) {
    return fail(error)
  }
}