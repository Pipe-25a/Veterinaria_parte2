import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./api', async (importOriginal) => {
    const original = await importOriginal()
    return {
        ...original,
        api: {
            get: vi.fn(),
            post: vi.fn(),
            put: vi.fn(),
            patch: vi.fn(),
        },
    }
})

import { api } from './api'
import {
    getAllUsers,
    getAllRoles,
    createUser,
    updateUser,
    deactivateUser,
    reactivateUser,
} from './userService'

beforeEach(() => {
    vi.clearAllMocks()
})

describe('userService', () => {
    it('lista usuarios y roles desde sus endpoints', async () => {
        api.get
            .mockResolvedValueOnce({ data: [{ id: 2, username: 'Ana' }] })
            .mockResolvedValueOnce({ data: [{ id: 1, name: 'ADMIN' }] })

        await expect(getAllUsers()).resolves.toEqual([{ id: 2, username: 'Ana' }])
        await expect(getAllRoles()).resolves.toEqual([{ id: 1, name: 'ADMIN' }])

        expect(api.get).toHaveBeenNthCalledWith(1, '/users')
        expect(api.get).toHaveBeenNthCalledWith(2, '/roles')
    })

    it('crea y actualiza usuarios con los campos permitidos', async () => {
        api.post.mockResolvedValue({ data: { id: 3 } })
        api.put.mockResolvedValue({ data: { id: 3, username: 'Ana' } })

        const created = await createUser({
            username: 'Ana',
            email: 'ana@example.com',
            password: 'secret',
            roleId: 2,
        })
        const updated = await updateUser(3, {
            username: 'Ana',
            email: 'ana@example.com',
            roleId: 2,
        })

        expect(created).toEqual({ id: 3 })
        expect(updated).toEqual({ id: 3, username: 'Ana' })
        expect(api.post).toHaveBeenCalledWith('/users', {
            username: 'Ana',
            email: 'ana@example.com',
            password: 'secret',
            roleId: 2,
            active: true,
        })
        expect(api.put).toHaveBeenCalledWith('/users/3', {
            username: 'Ana',
            email: 'ana@example.com',
            roleId: 2,
        })
    })

    it('desactiva usuarios y propaga errores del backend', async () => {
        api.patch.mockResolvedValue({ data: { id: 3, active: false } })
        await expect(deactivateUser(3)).resolves.toEqual({ id: 3, active: false })
        expect(api.patch).toHaveBeenCalledWith('/users/3/desactivar')

        const error = { response: { status: 409 } }
        api.post.mockRejectedValue(error)
        await expect(createUser({
            username: 'Ana',
            email: 'ana@example.com',
            password: 'secret',
            roleId: 2,
        })).rejects.toBe(error)
    })

    it('reactiva usuarios inactivos', async () => {
        api.patch.mockResolvedValue({ data: { id: 3, active: true } })
        await expect(reactivateUser(3)).resolves.toEqual({ id: 3, active: true })
        expect(api.patch).toHaveBeenCalledWith('/users/3/reactivar')
    })
})
