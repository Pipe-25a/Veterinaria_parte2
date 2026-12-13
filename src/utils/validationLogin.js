export function validationLogin({ identifier, email, password }) {
    const errors = {}
    const loginIdentifier = identifier ?? email

    if (!loginIdentifier?.trim()) {
        errors.identifier = 'El usuario o correo electrónico es obligatorio'
    }
    if (!password) {
        errors.password = 'La contraseña es obligatoria'
    }

    return {
        errors,
        isValid: Object.keys(errors).length === 0,
    };
}