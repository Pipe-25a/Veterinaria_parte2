import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Contact } from './Contact'

const mocks = vi.hoisted(() => ({
  sendMessage: vi.fn(),
}))

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ user: { name: 'Ana', email: 'ana@example.com' } }),
}))

vi.mock('../../services/messageService', () => ({
  sendMessage: mocks.sendMessage,
}))

const renderPage = () => render(
  <MemoryRouter>
    <Contact />
  </MemoryRouter>,
)

describe('Contact', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.sendMessage.mockResolvedValue({
      ok: false,
      errors: {
        subject: 'El asunto debe tener al menos 3 caracteres',
        message: 'El mensaje debe tener al menos 10 caracteres',
      },
    })
  })

  it('renderiza el formulario con los datos del usuario', () => {
    renderPage()

    expect(screen.getByRole('heading', { name: 'Contacto' })).toBeInTheDocument()
    expect(screen.getByLabelText(/Nombre/)).toHaveValue('Ana')
    expect(screen.getByLabelText(/Correo/)).toHaveValue('ana@example.com')
  })

  it('valida campos requeridos antes de llamar al servicio', async () => {
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Enviar correo' }))

    expect(await screen.findByText('El asunto debe tener al menos 3 caracteres')).toBeInTheDocument()
    expect(mocks.sendMessage).toHaveBeenCalledWith({
      name: 'Ana',
      email: 'ana@example.com',
      subject: '',
      message: '',
    })
  })

  it('muestra estado de envío y error cuando el backend no tiene endpoint de contacto', async () => {
    let resolveMessage
    mocks.sendMessage.mockReturnValueOnce(new Promise((resolve) => {
      resolveMessage = resolve
    }))
    renderPage()
    fireEvent.change(screen.getByLabelText(/Asunto/), { target: { value: 'Consulta' } })
    fireEvent.change(screen.getByLabelText(/Mensaje/), { target: { value: 'Consulta por mi mascota.' } })
    await userEvent.click(screen.getByRole('button', { name: 'Enviar correo' }))

    expect(screen.getByRole('button', { name: 'Enviando...' })).toBeDisabled()
    resolveMessage({
      ok: false,
      error: 'El envío de mensajes aún no está disponible en el backend.',
      errors: { form: 'El envío de mensajes aún no está disponible en el backend.' },
    })

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El envío de mensajes aún no está disponible en el backend.'
    )
    expect(screen.queryByText('Tu mensaje fue enviado. Te responderemos lo antes posible.')).not.toBeInTheDocument()
  })
})
