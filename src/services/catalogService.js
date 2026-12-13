import { api, obtenerMensajeError } from './api'

// TODO(confirmar backend): verificar /medications y los campos/verbos REST del catálogo.
const catalogEndpoints = () => ({
  services: '/services',
  categories: '/service-categories',
  medications: '/medicines', // <-- Cambiado a /medicines
})


export const normalizeService = (raw) => {
  const featured = raw.featured ?? raw.isFeatured
  return {
    id: raw.idService ?? raw.id,
    name: raw.name ?? '',
    description: raw.description ?? '',
    categoryId: raw.categoryId ?? '',
    //    categoryName: raw.categoryName ?? raw.category?.name ?? raw.category ?? '',
    categoryName: raw.categoryName ?? '',
    available: raw.available ?? true,
    price: raw.price ?? 0,
    featured: featured === true || featured === 'true',
  }
}

export const normalizeServiceCategory = (raw) => ({
  id: raw.idServiceCategory ?? raw.id,
  name: raw.name ?? '',
  description: raw.description ?? '',
})

export const normalizeMedication = (raw) => ({
  id: raw.idMedicine ?? raw.id,
  name: raw.name ?? '',
  category: raw.category ?? '',
  presentation: raw.presentation ?? '',
  price: raw.price ?? 0,
})

const toServiceRequest = ({ name, description, categoryId, price, featured }) => ({
  name: name.trim(),
  description: description?.trim() ?? '',
  categoryId: categoryId || null,
  price: Number(price),
  featured: featured === true || featured === 'true',
  available: true,
})

const toCategoryRequest = ({ name, description }) => ({
  name: name.trim(),
  description: description?.trim() ?? '',
})

const fail = (error) => ({
  ok: false,
  error: obtenerMensajeError(error),
  status: error.response?.status,
})

const executeMutation = async (request, resultKey, normalize) => {
  try {
    const { data } = await request()
    return { ok: true, [resultKey]: data == null ? null : normalize(data) }
  } catch (error) {
    return fail(error)
  }
}

const executeDelete = async (request) => {
  try {
    await request()
    return { ok: true }
  } catch (error) {
    return fail(error)
  }
}

export const getServices = async () => {
  try {
    const response = await api.get(catalogEndpoints().services)
    // Aseguramos que data sea un array. Si no lo es, devolvemos un array vacío.
    const data = Array.isArray(response.data) ? response.data : (response.data?.content || [])

    return { ok: true, services: data.map(normalizeService) }
  } catch (error) {
    return fail(error)
  }
}

export const getServiceCategories = async () => {
  try {
    const { data } = await api.get(catalogEndpoints().categories)
    return { ok: true, categories: data.map(normalizeServiceCategory) }
  } catch (error) {
    return fail(error)
  }
}

export const getMedications = async () => {
  try {
    const { data } = await api.get(catalogEndpoints().medications)
    return { ok: true, medications: data.map(normalizeMedication) }
  } catch (error) {
    return fail(error)
  }
}

export const createService = (service) =>
  executeMutation(
    () => api.post(catalogEndpoints().services, toServiceRequest(service)),
    'service',
    normalizeService,
  )

export const updateService = (id, service) =>
  executeMutation(
    () => api.put(`${catalogEndpoints().services}/${id}`, toServiceRequest(service)),
    'service',
    normalizeService,
  )

export const deleteService = (id) =>
  executeDelete(() => api.delete(`${catalogEndpoints().services}/${id}`))

export const createServiceCategory = (category) =>
  executeMutation(
    () => api.post(catalogEndpoints().categories, toCategoryRequest(category)),
    'category',
    normalizeServiceCategory,
  )

export const updateServiceCategory = (id, category) =>
  executeMutation(
    () => api.put(`${catalogEndpoints().categories}/${id}`, toCategoryRequest(category)),
    'category',
    normalizeServiceCategory,
  )

export const deleteServiceCategory = (id) =>
  executeDelete(() => api.delete(`${catalogEndpoints().categories}/${id}`))
