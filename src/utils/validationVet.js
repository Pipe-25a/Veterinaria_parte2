export const validateVetHistory = (data = {}) => {
  const errors = {}

  const pet = String(data.pet ?? '').trim()
  const species = String(data.species ?? '').trim()
  const type = String(data.type ?? '').trim()
  const diagnosis = String(data.diagnosis ?? '').trim()

  if (!pet) errors.pet = 'El nombre de la mascota es obligatorio'
  else if (pet.length < 2) errors.pet = 'El nombre debe tener al menos 2 caracteres'

  if (!species) errors.species = 'Debes seleccionar una especie'
  if (!type) errors.type = 'Debes seleccionar el tipo de atención'
  if (!diagnosis) errors.diagnosis = 'El diagnóstico es obligatorio'

  return { errors, isValid: Object.keys(errors).length === 0 }
}