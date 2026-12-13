import { afterEach, describe, expect, it, vi } from 'vitest'
import { sendMessage } from './messageService'

describe('sendMessage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('abre el correo del usuario con el mensaje preparado', () => {
    const location = { href: '' }
    vi.stubGlobal('window', { location })

    const result = sendMessage({
      name: 'Ana Pérez',
      email: 'ana@example.com',
      subject: 'Consulta',
      message: 'Quisiera consultar por mi mascota.',
    })

    expect(result).toEqual({ ok: true })
    expect(location.href).toContain('mailto:contacto@veterinariasanmarcos.cl?subject=Consulta')
  })
})
