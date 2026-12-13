import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./api', async (importOriginal) => {
    const original = await importOriginal()
    return {
        ...original,
        api: {
            get: vi.fn(),
            post: vi.fn(),
            put: vi.fn(),
            delete: vi.fn(),
        },
    }
})

import { api } from './api'
import {
    getServices,
    getServiceCategories,
    getMedications,
    createService,
    updateService,
    deleteService,
    createServiceCategory,
    updateServiceCategory,
    deleteServiceCategory,
} from './catalogService'

beforeEach(() => {
    vi.clearAllMocks()
})

describe('catalogService', () => {
    it('obtiene y normaliza servicios y categorías', async () => {
        api.get
            .mockResolvedValueOnce({
                data: [{
                    id: 1,
                    name: 'Consulta',
                    categoryId: '3',
                    categoryName: 'Consultas',
                    price: 15000,
                    featured: true,
                }],
            })
            .mockResolvedValueOnce({ data: [{ id: 3, name: 'Consultas' }] })

        const services = await getServices()
        const categories = await getServiceCategories()

        expect(api.get).toHaveBeenNthCalledWith(1, '/services')
        expect(api.get).toHaveBeenNthCalledWith(2, '/service-categories')
        expect(services.services[0]).toMatchObject({
            id: 1,
            name: 'Consulta',
            categoryId: '3',
            categoryName: 'Consultas',
            price: 15000,
            featured: true,
            available: true,
        })
        expect(categories.categories[0]).toEqual({
            id: 3,
            name: 'Consultas',
            description: '',
        })
    })

    it('obtiene medicamentos desde el endpoint de catálogo', async () => {
        api.get.mockResolvedValue({
            data: [{ id: 8, name: 'Vacuna', category: 'Inyectable', presentation: '1 dosis', price: 18000 }],
        })

        const result = await getMedications()

        expect(api.get).toHaveBeenCalledWith('/medicines')
        expect(result).toEqual({
            ok: true,
            medications: [{
                id: 8,
                name: 'Vacuna',
                category: 'Inyectable',
                presentation: '1 dosis',
                price: 18000,
            }],
        })
    })

    it('ejecuta CRUD de servicios y categorías con sus cuerpos REST', async () => {
        api.post.mockResolvedValue({ data: { id: 1, name: 'Control' } })
        api.put.mockResolvedValue({ data: { id: 1, name: 'Control actualizado' } })
        api.delete.mockResolvedValue({})

        const serviceInput = {
            name: ' Control ',
            description: ' Anual ',
            categoryId: '3',
            price: '12000',
            featured: 'true',
        }
        await createService(serviceInput)
        await updateService(1, serviceInput)
        await deleteService(1)
        await createServiceCategory({ name: ' Consultas ', description: ' General ' })
        await updateServiceCategory(3, { name: ' Consultas ', description: '' })
        await deleteServiceCategory(3)

        expect(api.post).toHaveBeenNthCalledWith(1, '/services', {
            name: 'Control',
            description: 'Anual',
            categoryId: '3',
            price: 12000,
            featured: true,
            available: true,
        })
        expect(api.put).toHaveBeenNthCalledWith(1, '/services/1', {
            name: 'Control',
            description: 'Anual',
            categoryId: '3',
            price: 12000,
            featured: true,
            available: true,
        })
        expect(api.delete).toHaveBeenNthCalledWith(1, '/services/1')
        expect(api.post).toHaveBeenNthCalledWith(2, '/service-categories', {
            name: 'Consultas',
            description: 'General',
        })
        expect(api.put).toHaveBeenNthCalledWith(2, '/service-categories/3', {
            name: 'Consultas',
            description: '',
        })
        expect(api.delete).toHaveBeenNthCalledWith(2, '/service-categories/3')
    })

    it('devuelve errores HTTP en el contrato estándar', async () => {
        api.get.mockRejectedValue({
            response: { status: 503, data: { message: 'Catálogo no disponible' } },
        })

        const result = await getServices()

        expect(result).toEqual({
            ok: false,
            error: 'Catálogo no disponible',
            status: 503,
        })
    })

    it('devuelve conflicto de duplicado al crear un servicio', async () => {
        api.post.mockRejectedValue({
            response: { status: 409, data: { message: 'El servicio ya existe' } },
        })

        const result = await createService({
            name: 'Consulta',
            description: '',
            categoryId: '',
            price: 10000,
            featured: false,
        })

        expect(result).toEqual({
            ok: false,
            error: 'El servicio ya existe',
            status: 409,
        })
    })

    it('devuelve errores de categorías y medicamentos con el contrato estándar', async () => {
        api.get
            .mockRejectedValueOnce({ response: { status: 500 } })
            .mockRejectedValueOnce({ code: 'ERR_NETWORK' })

        await expect(getServiceCategories()).resolves.toMatchObject({
            ok: false,
            error: 'Error del servidor (500).',
            status: 500,
        })
        await expect(getMedications()).resolves.toMatchObject({
            ok: false,
            error: 'No fue posible contactar la API. Revisa la conexión y CORS.',
        })
    })
})
