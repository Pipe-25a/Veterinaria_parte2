import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LoginPage } from './LoginPage'

const mocks = vi.hoisted(() => ({
  login: vi.fn(),
  navigate: vi.fn(),
  loading: false,
}))

vi.mock('../context/useAuth', () => ({
  useAuth: () => ({ login: mocks.login, loading: mocks.loading }),
}))

vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal()),
  useNavigate: () => mocks.navigate,
}))

const renderPage = () => render(
  <MemoryRouter>
    <LoginPage />
  </MemoryRouter>,
)

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.loading = false
    mocks.login.mockResolvedValue({ ok: true })
  })

  it('muestra el formulario y enlace de registro', () => {
    renderPage()

    expect(screen.getByRole('heading', { name: /Bienvenido/ })).toBeInTheDocument()
    expect(screen.getByLabelText(/Usuario o correo electrónico/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Regístrate' })).toHaveAttribute('href', '/register')
  })

  it('muestra y deshabilita el botón durante la carga', () => {
    mocks.loading = true
    renderPage()

    expect(screen.getByRole('button', { name: 'Ingresando...' })).toBeDisabled()
  })

  it('muestra errores de validación sin llamar al servicio', async () => {
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar Sesión' }))

    expect(await screen.findByText('El usuario o correo electrónico es obligatorio')).toBeInTheDocument()
    expect(mocks.login).not.toHaveBeenCalled()
  })

  it('muestra errores de API y navega al completar el inicio de sesión', async () => {
    mocks.login
      .mockResolvedValueOnce({ ok: false, error: 'Credenciales incorrectas' })
      .mockResolvedValueOnce({ ok: true })
    renderPage()

    await userEvent.type(screen.getByLabelText(/Usuario o correo electrónico/), 'ana')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'password-123')
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar Sesión' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Credenciales incorrectas')

    await userEvent.click(screen.getByRole('button', { name: 'Iniciar Sesión' }))
    expect(mocks.navigate).toHaveBeenCalledWith('/')
  })
})
