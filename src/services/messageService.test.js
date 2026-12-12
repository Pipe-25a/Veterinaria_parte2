import { describe, expect, it } from 'vitest'
import { sendMessage } from './messageService'

describe('sendMessage', () => {
  it('does not report success until contact delivery is configured', () => {
    const result = sendMessage({
      name: 'Ana Pérez',
      email: 'ana@example.com',
      subject: 'Consulta',
      message: 'Quisiera consultar por mi mascota.',
    })

    expect(result).toEqual({
      ok: false,
      errors: { form: 'El envío de mensajes aún no está disponible.' },
    })
  })
})
