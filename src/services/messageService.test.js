import { describe, expect, it } from 'vitest'
import { sendMessage } from './messageService'

describe('sendMessage', () => {
  it('prepares an honest mailto fallback without claiming the message was sent', async () => {
    const result = await sendMessage({
      name: 'Ana Pérez',
      email: 'ana@example.com',
      subject: 'Consulta',
      message: 'Quisiera consultar por mi mascota.',
    })

    expect(result).toMatchObject({
      ok: true,
      mailto: expect.stringContaining('mailto:contacto@veterinariasanmarcos.cl'),
      message: 'Preparamos el correo. Ábrelo en tu aplicación para enviarlo.',
    })
    expect(decodeURIComponent(result.mailto)).toContain('Consulta')
    expect(decodeURIComponent(result.mailto)).toContain('ana@example.com')
  })

  it('devuelve los errores de validación sin intentar un envío', async () => {
    await expect(sendMessage({ name: '', email: '', subject: '', message: '' })).resolves.toMatchObject({
      ok: false,
      errors: {
        name: 'El nombre es obligatorio',
        email: 'El correo no tiene un formato válido',
      },
    })
  })
})
