import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./api', async (importOriginal) => {
    const original = await importOriginal()
    return {
        ...original,
        api: { post: vi.fn() },
    }
})

import { api } from './api'
import { loginRequest, registerRequest } from './authService'

beforeEach(() => {
    vi.clearAllMocks()
})

describe('authService', () => {
    it('envía credenciales y devuelve la respuesta de inicio de sesión', async () => {
        const response = { accessToken: 'jwt', username: 'Ana' }
        api.post.mockResolvedValue({ data: response })

        await expect(loginRequest({ identifier: 'ana@example.com', password: 'secret' }))
            .resolves.toEqual(response)

        expect(api.post).toHaveBeenCalledWith('/auth/login', {
            identifier: 'ana@example.com',
            password: 'secret',
        })
    })

    it('envía datos de registro y devuelve la respuesta del backend', async () => {
        const response = { accessToken: 'jwt', userId: 7 }
        api.post.mockResolvedValue({ data: response })

        await expect(registerRequest({
            username: 'Ana',
            email: 'ana@example.com',
            password: 'secret',
        })).resolves.toEqual(response)

        expect(api.post).toHaveBeenCalledWith('/auth/register', {
            username: 'Ana',
            email: 'ana@example.com',
            password: 'secret',
        })
    })

    it('propaga errores HTTP de autenticación sin convertirlos en éxito', async () => {
        const error = { response: { status: 401 } }
        api.post.mockRejectedValue(error)

        await expect(loginRequest({ identifier: 'bad', password: 'bad' })).rejects.toBe(error)
    })

    it('propaga el conflicto cuando el registro ya existe', async () => {
        const error = { response: { status: 409, data: { message: 'El usuario ya existe' } } }
        api.post.mockRejectedValue(error)

        await expect(registerRequest({
            username: 'Ana',
            email: 'ana@example.com',
            password: 'secret',
        })).rejects.toBe(error)
        expect(api.post).toHaveBeenCalledWith('/auth/register', {
            username: 'Ana',
            email: 'ana@example.com',
            password: 'secret',
        })
    })
})
