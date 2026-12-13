import axios from 'axios'

const TOKEN_KEY = 'auth_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token)
export const clearToken = () => localStorage.removeItem(TOKEN_KEY)

// F7: revisa el "exp" del JWT sin llamar al backend
export const isTokenExpired = (token = getToken()) => {
    if (!token) return true
    try {
        const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
        const payload = JSON.parse(atob(base64))
        return typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now()
    } catch {
        return true
    }
}

// F7: el AuthContext puede registrar aquí su logout + navigate('/login')
let onUnauthorized = () => {
    if (window.location.pathname !== '/login') {
        window.location.assign('/login')
    }
}
export const setUnauthorizedHandler = (fn) => {
    onUnauthorized = fn
}

export const api = axios.create({
    // F10: el backend corre en 8080
    baseURL: import.meta.env.VITE_API_URL || 'http://100.30.235.253:8080/api/v1',
    timeout: 10000,
})

// Adjunta el token en cada petición
api.interceptors.request.use((config) => {
    const token = getToken()
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

// Manejo global de errores
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const esLogin = error.config?.url?.includes('/auth/login')
        // En el login un 401 es "credenciales malas", no sesión vencida
        if (error.response?.status === 401 && !esLogin) {
            clearToken()
            onUnauthorized()
        }
        return Promise.reject(error)
    }
)

// Función para traducir los errores del backend a texto legible
export function obtenerMensajeError(error) {
    if (error.response) {
        const data = error.response.data
        if (data && typeof data.message === 'string') {
            return data.message
        }
        if (error.response.status === 403) {
            return 'No tienes permiso para realizar esta acción.'
        }
        return `Error del servidor (${error.response.status}).`
    }
    if (error.code === 'ECONNABORTED') {
        return 'La API tardó demasiado.'
    }
    return 'No fue posible contactar la API. Revisa la conexión y CORS.'
}