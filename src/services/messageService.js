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

// Valida el formulario. No se persiste ni se afirma el envío sin un servicio configurado.
export const sendMessage = (form) => {
  const errors = validateMessage(form)
  if (Object.keys(errors).length > 0) return { ok: false, errors }

  // Abre el programa de correo del usuario con el mensaje listo para enviar.
  const body = `${form.message}\n\n${form.name} (${form.email})`
  window.location.href = `mailto:contacto@veterinariasanmarcos.cl?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(body)}`
  return { ok: true }
}