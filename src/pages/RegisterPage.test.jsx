import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { RegisterPage } from './RegisterPage'

const mocks = vi.hoisted(() => ({
  register: vi.fn(),
  navigate: vi.fn(),
  loading: false,
}))

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ register: mocks.register, loading: mocks.loading }),
}))

vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal()),
  useNavigate: () => mocks.navigate,
}))

const renderPage = () => render(
  <MemoryRouter>
    <RegisterPage />
  </MemoryRouter>,
)

describe('RegisterPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.loading = false
    mocks.register.mockResolvedValue({ ok: true })
  })

  it('muestra el formulario y enlace de inicio de sesión', () => {
    renderPage()

    expect(screen.getByRole('heading', { name: /Registro Clínica San Marcos/ })).toBeInTheDocument()
    expect(screen.getByLabelText('Nombre completo')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Inicia sesión' })).toHaveAttribute('href', '/login')
  })

  it('muestra y deshabilita el botón durante la carga', () => {
    mocks.loading = true
    renderPage()

    expect(screen.getByRole('button', { name: 'Registrando...' })).toBeDisabled()
  })

  it('envía los datos de registro y navega al completar', async () => {
    renderPage()

    await userEvent.type(screen.getByLabelText('Nombre completo'), 'Ana Perez')
    await userEvent.type(screen.getByLabelText(/Correo electrónico/), 'ana@example.com')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'password-123')
    await userEvent.click(screen.getByRole('button', { name: 'Crear Cuenta' }))

    expect(mocks.register).toHaveBeenCalledWith({
      name: 'Ana Perez',
      email: 'ana@example.com',
      password: 'password-123',
    })
    expect(mocks.navigate).toHaveBeenCalledWith('/')
  })

  it('muestra errores de validación y de API', async () => {
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Crear Cuenta' }))
    expect(await screen.findByText('El nombre completo es obligatorio')).toBeInTheDocument()
    expect(mocks.register).not.toHaveBeenCalled()

    mocks.register.mockResolvedValueOnce({ ok: false, error: 'Correo ya registrado' })
    await userEvent.type(screen.getByLabelText('Nombre completo'), 'Ana Perez')
    await userEvent.type(screen.getByLabelText(/Correo electrónico/), 'ana@example.com')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'password-123')
    await userEvent.click(screen.getByRole('button', { name: 'Crear Cuenta' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Correo ya registrado')
  })
})
