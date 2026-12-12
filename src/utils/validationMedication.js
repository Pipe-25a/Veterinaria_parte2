export const validateMedication = (data = {}) => {
  const errors = {}
  const name = String(data.name ?? '').trim()
  const price = data.price

  if (!name) errors.name = 'El nombre del medicamento es obligatorio'

  if (
    price === '' ||
    price === undefined ||
    price === null ||
    Number.isNaN(Number(price)) ||
    Number(price) < 0
  ) {
    errors.price = 'El precio debe ser un número mayor o igual a 0'
  }

  return { errors, isValid: Object.keys(errors).length === 0 }
}
