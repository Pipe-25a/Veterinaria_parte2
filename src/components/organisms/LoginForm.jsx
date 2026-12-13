import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FormField } from '../molecules/FormField'
import { Button } from '../atoms/Button'
import { useAuth } from '../../context/useAuth'
import { validationLogin } from '../../utils/validationLogin'

export function LoginForm() {
    const { login, loading } = useAuth()
    const navigate = useNavigate()
    const [identifier, setIdentifier] = useState('')
    const [password, setPassword] = useState('')
    const [errors, setErrors] = useState({})
    const [apiError, setApiError] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        setApiError('')
        const { errors: newErrors, isValid } = validationLogin({ identifier, password })
        setErrors(newErrors)
        if (!isValid) return

        const result = await login({ identifier, password })
        if (!result.ok) {
            setApiError(result.error)
            return
        }
        navigate('/')
    }

    return (
        <form onSubmit={handleSubmit} noValidate>
            {apiError && <div className="alert alert-danger mb-3" role="alert">{apiError}</div>}
            <FormField
                id="identifier"
                label="Usuario o correo electrónico"
                type="text"
                placeholder="usuario o correo@dominio.com"
                value={identifier}
                onChange={(e) => {
                    setIdentifier(e.target.value)
                    if (errors.identifier) setErrors((p) => ({ ...p, identifier: '' }))
                }}
                error={errors.identifier}
            />
            <FormField
                id="password"
                label="Contraseña"
                type="password"
                placeholder="******"
                value={password}
                onChange={(e) => {
                    setPassword(e.target.value)
                    if (errors.password) setErrors((p) => ({ ...p, password: '' }))
                }}
                error={errors.password}
            />
            <Button type="submit" disabled={loading}>
                {loading ? 'Ingresando...' : 'Iniciar Sesión'}
            </Button>
        </form>
    )
}
