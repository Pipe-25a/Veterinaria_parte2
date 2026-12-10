import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
    register: vi.fn(),
    navigate: vi.fn(),
}))

vi.mock('../../context/AuthContext', () => ({
    useAuth: () => ({ register: mocks.register, loading: false }),
}))

vi.mock('react-router-dom', () => ({
    useNavigate: () => mocks.navigate,
}))

import { RegisterForm } from './RegisterForm'

beforeEach(() => {
    vi.clearAllMocks()
})

const enterRegistration = () => {
    fireEvent.change(screen.getByLabelText('Nombre completo'), {
        target: { value: 'Ana Pérez' },
    })
    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
        target: { value: 'ana@example.com' },
    })
    fireEvent.change(screen.getByLabelText('Contraseña'), {
        target: { value: 'password123' },
    })
}

describe('RegisterForm', () => {
    it('valida los campos obligatorios antes de enviar', () => {
        render(<RegisterForm />)

        fireEvent.click(screen.getByRole('button', { name: 'Crear Cuenta' }))

        expect(screen.getByText('El nombre completo es obligatorio')).toBeInTheDocument()
        expect(screen.getByText('El correo electrónico es obligatorio')).toBeInTheDocument()
        expect(screen.getByText('La contraseña es obligatoria')).toBeInTheDocument()
        expect(mocks.register).not.toHaveBeenCalled()
    })

    it('envía los datos válidos y presenta el error de registro', async () => {
        mocks.register.mockResolvedValue({ ok: false, error: 'El correo ya está registrado' })
        render(<RegisterForm />)
        enterRegistration()

        fireEvent.click(screen.getByRole('button', { name: 'Crear Cuenta' }))

        await screen.findByText('El correo ya está registrado')
        expect(mocks.register).toHaveBeenCalledWith({
            name: 'Ana Pérez',
            email: 'ana@example.com',
            password: 'password123',
        })
        expect(mocks.navigate).not.toHaveBeenCalled()
    })

    it('navega al inicio cuando el registro tiene éxito', async () => {
        mocks.register.mockResolvedValue({ ok: true, user: { id: 2 } })
        render(<RegisterForm />)
        enterRegistration()

        fireEvent.click(screen.getByRole('button', { name: 'Crear Cuenta' }))

        await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith('/'))
    })
})
