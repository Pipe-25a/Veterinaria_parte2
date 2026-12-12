import { describe, expect, it } from 'vitest'
import { validateMedication } from './validationMedication'

describe('validateMedication', () => {
  it('requires a name and a non-negative price', () => {
    expect(validateMedication({ name: ' ', price: -1 })).toEqual({
      errors: {
        name: 'El nombre del medicamento es obligatorio',
        price: 'El precio debe ser un número mayor o igual a 0',
      },
      isValid: false,
    })
  })

  it('accepts a name and zero price', () => {
    expect(validateMedication({ name: 'Vacuna', price: '0' })).toEqual({
      errors: {},
      isValid: true,
    })
  })
})
