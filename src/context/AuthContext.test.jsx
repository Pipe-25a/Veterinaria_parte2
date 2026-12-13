import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
    loginRequest: vi.fn(),
    registerRequest: vi.fn(),
    setUnauthorizedHandler: vi.fn(),
    unauthorizedHandler: null,
}))

vi.mock('../services/authService', () => ({
    loginRequest: mocks.loginRequest,
    registerRequest: mocks.registerRequest,
}))

vi.mock('../services/api', async (importOriginal) => {
    const original = await importOriginal()
    return {
        ...original,
        setUnauthorizedHandler: mocks.setUnauthorizedHandler,
    }
})

import { AuthProvider } from './AuthContext'
import { useAuth } from './useAuth'

function SessionProbe() {
    const { user, loading, login, register, logout } = useAuth()
    const [resultMessage, setResultMessage] = useState('')
    return (
        <div>
            <span>{user?.name ?? 'Invitado'}</span>
            <span>{loading ? 'Cargando' : 'Listo'}</span>
            <span>{resultMessage}</span>
            <button onClick={async () => {
                const result = await login({ email: 'ana@example.com', password: 'password123' })
                setResultMessage(result.error ?? 'Login correcto')
            }}>
                Probar login
            </button>
            <button onClick={async () => {
                const result = await register({
                    name: 'Ana Pérez',
                    email: 'ana@example.com',
                    password: 'password123',
                })
                setResultMessage(result.error ?? 'Registro correcto')
            }}>
                Probar registro
            </button>
            <button onClick={logout}>Cerrar sesión</button>
        </div>
    )
}

const response = {
    userId: 7,
    username: 'Ana',
    email: 'ana@example.com',
    role: 'VETERINARIO',
    accessToken: 'header.eyJleHAiOjQxMDI0NDQ4MDB9.signature',
}

const renderProvider = () => render(
    <AuthProvider>
        <SessionProbe />
    </AuthProvider>,
)

describe('AuthProvider', () => {
    beforeEach(() => {
        localStorage.clear()
        vi.clearAllMocks()
        mocks.unauthorizedHandler = null
        mocks.setUnauthorizedHandler.mockImplementation((handler) => {
            mocks.unauthorizedHandler = handler
        })
    })

    it('descarta y limpia una sesión cuyo JWT ya expiró', () => {
        localStorage.setItem('auth_token', 'header.eyJleHAiOjF9.signature')
        localStorage.setItem('auth_user', JSON.stringify({ id: 1, role: 'dueno' }))

        renderProvider()

        expect(screen.getByText('Invitado')).toBeInTheDocument()
        expect(localStorage.getItem('auth_token')).toBeNull()
        expect(localStorage.getItem('auth_user')).toBeNull()
    })

    it('envía credenciales al servicio, guarda la sesión y permite cerrar sesión', async () => {
        mocks.loginRequest.mockResolvedValue(response)
        renderProvider()

        fireEvent.click(screen.getByRole('button', { name: 'Probar login' }))

        await screen.findByText('Ana')
        expect(mocks.loginRequest).toHaveBeenCalledWith({
            identifier: 'ana@example.com',
            password: 'password123',
        })
        expect(localStorage.getItem('auth_token')).toBe(response.accessToken)
        expect(JSON.parse(localStorage.getItem('auth_user'))).toEqual({
            id: 7,
            name: 'Ana',
            username: 'Ana',
            email: 'ana@example.com',
            role: 'vet',
        })

        fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }))

        expect(screen.getByText('Invitado')).toBeInTheDocument()
        expect(localStorage.getItem('auth_token')).toBeNull()
        expect(localStorage.getItem('auth_user')).toBeNull()
    })

    it('registra una cuenta y limpia la sesión al recibir un 401', async () => {
        mocks.registerRequest.mockResolvedValue(response)
        renderProvider()

        fireEvent.click(screen.getByRole('button', { name: 'Probar registro' }))

        await screen.findByText('Ana')
        expect(mocks.registerRequest).toHaveBeenCalledWith({
            username: 'Ana Pérez',
            email: 'ana@example.com',
            password: 'password123',
        })
        expect(mocks.setUnauthorizedHandler).toHaveBeenCalledOnce()

        await waitFor(() => expect(mocks.unauthorizedHandler).toEqual(expect.any(Function)))
        act(() => mocks.unauthorizedHandler())

        expect(screen.getByText('Invitado')).toBeInTheDocument()
        expect(localStorage.getItem('auth_token')).toBeNull()
        expect(localStorage.getItem('auth_user')).toBeNull()
    })

    it('devuelve errores de autenticación y termina el estado de carga', async () => {
        mocks.loginRequest.mockRejectedValue({
            response: { status: 401, data: { message: 'Credenciales inválidas' } },
        })
        renderProvider()

        fireEvent.click(screen.getByRole('button', { name: 'Probar login' }))

        expect(await screen.findByText('Credenciales inválidas')).toBeInTheDocument()
        await waitFor(() => expect(screen.getByText('Listo')).toBeInTheDocument())
        expect(screen.getByText('Invitado')).toBeInTheDocument()
    })
})
