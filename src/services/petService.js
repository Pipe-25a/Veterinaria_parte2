import { api, obtenerMensajeError } from './api'

// Respuesta del backend -> forma que usan las páginas.
// Si los nombres de campos del backend difieren, se ajusta SOLO aquí.
export const normalizePet = (raw) => {
  if (!raw || typeof raw !== 'object') return null
  return {
    id: raw.idPet ?? raw.id,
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

// El backend filtra por el dueño del token (B3)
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

export const addPet = async ({ name, species, breed = '', age = 0 }) => {
  if (!name?.trim() || !species) {
    return { ok: false, error: 'El nombre y la especie son obligatorios' }
  }
  const ageNum = Number(age)
  if (age === '' || Number.isNaN(ageNum) || ageNum < 0) {
    return { ok: false, error: 'La edad debe ser un número válido' }
  }
  try {
    // El dueño NO se envía: lo toma el servidor desde el JWT
    const { data } = await api.post('/pets', {
      name: name.trim(),
      species,
      breed: breed.trim(),
      age: ageNum,
    })
    const pet = normalizePet(data)
    return { ok: true, pet, mascota: pet }
  } catch (error) {
    return fail(error)
  }
}