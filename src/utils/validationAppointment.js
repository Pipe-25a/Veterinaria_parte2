export const validationAppointment = ({ petName, species, date, time, service }) => {
    const errors = {}

    if (!petName || !petName.trim()) {
        errors.petName = 'El nombre de la mascota es obligatorio'
    } else if (petName.trim().length < 2) {
        errors.petName = 'El nombre debe tener al menos 2 caracteres'
    }

    if (!species) {
        errors.species = 'Debes seleccionar una especie'
    }

    if (!date) {
        errors.date = 'La fecha de la cita es obligatoria'
    } else {
        const today = new Date()
        const todayString = [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, '0'),
            String(today.getDate()).padStart(2, '0'),
        ].join('-')

        if (date < todayString) {
            errors.date = 'La fecha no puede ser en el pasado'
        } else if (date === todayString && time) {
            const currentTime = `${String(today.getHours()).padStart(2, '0')}:${String(today.getMinutes()).padStart(2, '0')}`
            if (/^\d{2}:\d{2}$/.test(time) && time < currentTime) {
                errors.time = 'La hora no puede estar en el pasado'
            }
        }
    }

    if (!time) {
        errors.time = 'La hora de la cita es obligatoria'
    }

    if (!service || !service.trim()) {
        errors.service = 'Debes seleccionar un servicio'
    }

    return {
        errors,
        isValid: Object.keys(errors).length === 0,
    }
}