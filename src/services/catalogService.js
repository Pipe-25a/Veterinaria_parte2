import { api, obtenerMensajeError } from './api'

// TODO(confirmar backend): verificar /medications y los campos/verbos REST del catálogo.
const catalogEndpoints = () => ({
  services: '/services',
  categories: '/service-categories',
  medications: '/medicines',
  medicationCategories: '/medicine-categories',
})


export const normalizeService = (raw) => {
  const featured = raw.featured ?? raw.isFeatured
  return {
    id: raw.id ?? raw.idService,
    name: raw.name ?? raw.service ?? '',
    description: raw.description ?? '',
    categoryId: raw.categoryId ?? raw.category?.id ?? '',
    categoryName: raw.categoryName ?? raw.category?.name ?? '',
    available: raw.available ?? true,
    price: raw.price === null ? null : raw.price ?? 0,
    featured: featured === true || featured === 'true',
  }
}

export const normalizeServiceCategory = (raw) => ({
  id: raw.idServiceCategory ?? raw.id,
  name: raw.name ?? '',
  description: raw.description ?? '',
})

// TODO(backend): MedicineDto no expone el campo "type" del diagrama; entrega categoryId, stock y active.
export const normalizeMedication = (raw) => ({
  id: raw.id ?? raw.idMedicine,
  categoryId: raw.categoryId ?? raw.category?.idMedicineCategory ?? null,
  categoryName: raw.categoryName ?? raw.category?.name ?? '',
  name: raw.name ?? '',
  description: raw.description ?? '',
  price: raw.price ?? 0,
  stock: raw.stock ?? 0,
  active: raw.active ?? true,
})

export const normalizeMedicationCategory = (raw) => ({
  id: raw.id ?? raw.idMedicineCategory,
  name: raw.name ?? '',
})

const toServiceRequest = ({ name, description, categoryId, price, featured }) => ({
  name: name.trim(),
  description: description?.trim() ?? '',
  categoryId: categoryId === '' ? null : categoryId ?? null,
  price: Number(price),
  featured: featured === true || featured === 'true',
  available: true,
})

const toCategoryRequest = ({ name, description }) => ({
  name: name.trim(),
  description: description?.trim() ?? '',
})

const toMedicationRequest = ({ name, description, categoryId, price, stock, active }) => ({
  name: name.trim(),
  description: description?.trim() ?? '',
  categoryId: categoryId === '' ? null : categoryId ?? null,
  price: Number(price),
  stock: Number(stock ?? 0),
  ...(active === undefined || active === '' ? {} : { active: active === true || active === 'true' }),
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

export const getMedicationCategories = async () => {
  try {
    const { data } = await api.get(catalogEndpoints().medicationCategories)
    return { ok: true, categories: data.map(normalizeMedicationCategory) }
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

export const createMedication = (medication) =>
  executeMutation(
    () => api.post(catalogEndpoints().medications, toMedicationRequest(medication)),
    'medication',
    normalizeMedication,
  )

export const updateMedication = (id, medication) =>
  executeMutation(
    () => api.put(`${catalogEndpoints().medications}/${id}`, toMedicationRequest(medication)),
    'medication',
    normalizeMedication,
  )

export const deleteMedication = (id) =>
  executeDelete(() => api.delete(`${catalogEndpoints().medications}/${id}`))
