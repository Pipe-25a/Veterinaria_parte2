import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
    login: vi.fn(),
    navigate: vi.fn(),
}))

vi.mock('../../context/useAuth', () => ({
    useAuth: () => ({ login: mocks.login, loading: false }),
}))

vi.mock('react-router-dom', () => ({
    useNavigate: () => mocks.navigate,
}))

import { LoginForm } from './LoginForm'

beforeEach(() => {
    vi.clearAllMocks()
})

const enterCredentials = () => {
    fireEvent.change(screen.getByLabelText('Usuario o correo electrónico'), {
        target: { value: 'ana' },
    })
    fireEvent.change(screen.getByLabelText('Contraseña'), {
        target: { value: 'password123' },
    })
}

describe('LoginForm', () => {
    it('muestra errores de validación y evita enviar datos inválidos', () => {
        render(<LoginForm />)

        fireEvent.click(screen.getByRole('button', { name: 'Iniciar Sesión' }))

        expect(screen.getByText('El usuario o correo electrónico es obligatorio')).toBeInTheDocument()
        expect(screen.getByText('La contraseña es obligatoria')).toBeInTheDocument()
        expect(mocks.login).not.toHaveBeenCalled()
    })

    it('envía credenciales válidas, muestra error del servidor y no navega', async () => {
        mocks.login.mockResolvedValue({ ok: false, error: 'Credenciales inválidas' })
        render(<LoginForm />)
        enterCredentials()

        fireEvent.click(screen.getByRole('button', { name: 'Iniciar Sesión' }))

        await screen.findByText('Credenciales inválidas')
        expect(mocks.login).toHaveBeenCalledWith({
            identifier: 'ana',
            password: 'password123',
        })
        expect(mocks.navigate).not.toHaveBeenCalled()
    })

    it('navega al inicio después de iniciar sesión correctamente', async () => {
        mocks.login.mockResolvedValue({ ok: true, user: { id: 1 } })
        render(<LoginForm />)
        enterCredentials()

        fireEvent.click(screen.getByRole('button', { name: 'Iniciar Sesión' }))

        await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith('/'))
    })

    it('permite iniciar sesión con usuario y contraseña corta', async () => {
        mocks.login.mockResolvedValue({ ok: true, user: { id: 1 } })
        render(<LoginForm />)
        fireEvent.change(screen.getByLabelText('Usuario o correo electrónico'), {
            target: { value: 'admin' },
        })
        fireEvent.change(screen.getByLabelText('Contraseña'), {
            target: { value: '123' },
        })

        fireEvent.click(screen.getByRole('button', { name: 'Iniciar Sesión' }))

        await waitFor(() => {
            expect(mocks.login).toHaveBeenCalledWith({
                identifier: 'admin',
                password: '123',
            })
        })
    })
})
