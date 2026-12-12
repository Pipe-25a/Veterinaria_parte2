import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EmailForm } from './EmailForm'

describe('EmailForm', () => {
  it('muestra errores generales del envío', async () => {
    const onSubmit = vi.fn(() => ({
      ok: false,
      errors: { form: 'El envío de mensajes aún no está disponible.' },
    }))

    render(<EmailForm onSubmit={onSubmit} />)
    await userEvent.click(screen.getByRole('button', { name: 'Enviar correo' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El envío de mensajes aún no está disponible.'
    )
  })
})
