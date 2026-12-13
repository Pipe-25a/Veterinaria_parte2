import { describe, expect, it } from 'vitest'
import { validateVetHistory } from './validationVet'

describe('validateVetHistory', () => {
  it('requiere diagnóstico no vacío', () => {
    const result = validateVetHistory({
      pet: 'Rex',
      species: 'Perro',
      type: 'Consulta',
      diagnosis: '  ',
    })

    expect(result.isValid).toBe(false)
    expect(result.errors.diagnosis).toBe('El diagnóstico es obligatorio')
  })

  it('acepta los datos de la atención sin fecha manual', () => {
    const result = validateVetHistory({
      pet: 'Rex',
      species: 'Perro',
      type: 'Consulta',
      diagnosis: 'Control general',
    })

    expect(result).toEqual({ errors: {}, isValid: true })
  })
})
