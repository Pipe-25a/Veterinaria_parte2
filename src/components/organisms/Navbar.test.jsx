import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
    logout: vi.fn(),
    navigate: vi.fn(),
    user: null,
}))

vi.mock('../../context/AuthContext', () => ({
    useAuth: () => ({ user: mocks.user, logout: mocks.logout }),
}))

vi.mock('react-router-dom', async (importOriginal) => {
    const original = await importOriginal()
    return { ...original, useNavigate: () => mocks.navigate }
})

import { Navbar } from './Navbar'

beforeEach(() => {
    vi.clearAllMocks()
    mocks.user = null
})

const renderNavbar = () => render(
    <MemoryRouter>
        <Navbar />
    </MemoryRouter>,
)

describe('Navbar', () => {
    it('muestra enlaces de acceso y dirige las citas de un visitante al login', () => {
        renderNavbar()

        expect(screen.getByRole('link', { name: 'Ingresar' })).toHaveAttribute('href', '/login')
        expect(screen.getByRole('link', { name: 'Registrarse' })).toHaveAttribute('href', '/register')
        expect(screen.getByRole('link', { name: 'Agendar Cita' })).toHaveAttribute('href', '/login')
        expect(screen.getByRole('link', { name: 'Blog' })).toHaveAttribute('href', '/blog')
        expect(screen.queryByRole('button', { name: 'Salir' })).not.toBeInTheDocument()
    })

    it('muestra panel del usuario, cierra el menú y ejecuta el cierre de sesión', () => {
        mocks.user = { name: 'Ana', role: 'vet' }
        renderNavbar()

        expect(screen.getByRole('link', { name: 'Mi Panel' })).toHaveAttribute('href', '/vet')
        expect(screen.queryByRole('link', { name: 'Agendar Cita' })).not.toBeInTheDocument()
        const menu = document.querySelector('.navbar-collapse')
        expect(menu).not.toHaveClass('show')

        fireEvent.click(screen.getByRole('button', { name: 'Toggle navigation' }))
        expect(menu).toHaveClass('show')

        fireEvent.click(screen.getByRole('button', { name: 'Salir' }))

        expect(mocks.logout).toHaveBeenCalledOnce()
        expect(mocks.navigate).toHaveBeenCalledWith('/')
        expect(menu).not.toHaveClass('show')
    })

    it('ofrece el acceso a mascotas en la navegación del dueño', () => {
        mocks.user = { name: 'Ana', role: 'dueno' }
        renderNavbar()

        expect(screen.getByRole('link', { name: 'Mis Mascotas' })).toHaveAttribute(
            'href',
            '/dueno/mascotas',
        )
    })
})
