import contactItems from '../data/contact.json'

// Valida el formulario de contacto. Vacío = formulario válido.
export const validateMessage = ({ name = '', email = '', subject = '', message = '' }) => {
  const errors = {}
  if (!name.trim()) errors.name = 'El nombre es obligatorio'
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = 'El correo no tiene un formato válido'
  if (subject.trim().length < 3) errors.subject = 'El asunto debe tener al menos 3 caracteres'
  if (subject.trim().length > 100) errors.subject = 'El asunto no puede superar los 100 caracteres'
  if (message.trim().length < 10) errors.message = 'El mensaje debe tener al menos 10 caracteres'
  if (message.trim().length > 1000) errors.message = 'El mensaje no puede superar los 1000 caracteres'
  return errors
}

export const sendMessage = async (form) => {
  const errors = validateMessage(form)
  if (Object.keys(errors).length > 0) return { ok: false, errors }

  const recipient = contactItems.find((item) => item.id === 'email')?.value
  if (!recipient) {
    const error = 'No hay una dirección de correo de contacto configurada.'
    return { ok: false, error, errors: { form: error } }
  }

  const subject = encodeURIComponent(form.subject.trim())
  const body = encodeURIComponent(
    `Nombre: ${form.name.trim()}\nCorreo: ${form.email.trim()}\n\n${form.message.trim()}`,
  )
  return {
    ok: true,
    mailto: `mailto:${recipient}?subject=${subject}&body=${body}`,
    message: 'Preparamos el correo. Ábrelo en tu aplicación para enviarlo.',
  }
}