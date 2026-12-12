import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { EmailForm } from './EmailForm'

describe('EmailForm', () => {
  it('muestra errores generales del envío', () => {
    const onSubmit = vi.fn(() => ({
      ok: false,
      errors: { form: 'El envío de mensajes aún no está disponible.' },
    }))

    render(<EmailForm onSubmit={onSubmit} />)
    fireEvent.click(screen.getByRole('button', { name: 'Enviar correo' }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'El envío de mensajes aún no está disponible.'
    )
  })
})
