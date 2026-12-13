import { useEffect } from 'react' // <-- Agrega esto
import './App.css'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { ROLE_HOME } from './data/roles'
import { HomePage } from './pages/HomePage'
import { BlogPage } from './pages/BlogPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { DuenoDashboard } from './pages/dueno/DuenoDashboard'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AdminDashboard } from './pages/admin/AdminDashboard'
import { VetDashboard } from './pages/vet/VetDashboard'

function Logout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    logout();
    navigate('/', { replace: true });
  }, [logout, navigate]);

  return null; // No renderiza nada, solo hace la acción
}

export function App() {
  const { user } = useAuth()

  // Ruta a la que va un usuario logueado (para redirigirlo si intenta ir a /login)
  //  2. (Opcional pero recomendado) Cambié el '/dueno' por '/' para que 
  // cualquier rol sin panel definido caiga al home público.
  const home = user ? (ROLE_HOME[user.role] ?? '/') : '/login'

  return (
    // Diseño general (estilos en App.css), para TODAS las páginas
    <div className="app-layout">
      <Routes>
        {/* Página principal pública: SIEMPRE se muestra, esté logueado o no */}
        <Route path="/" element={<HomePage />} />
        <Route path="/blog" element={<BlogPage />} />

        <Route
          path="/login"
          element={user ? <Navigate to={home} replace /> : <LoginPage />}
        />
        <Route
          path="/register"
          element={user ? <Navigate to={home} replace /> : <RegisterPage />}
        />

        <Route
          path="/dueno/*"
          element={
            <ProtectedRoute roles={['dueno']}>
              <DuenoDashboard />
            </ProtectedRoute>
          }
        />
        {/*  3. Agregamos la ruta protegida para el Admin */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute roles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/vet/*"
          element={
            <ProtectedRoute roles={['vet', 'recepcionista']}>
              <VetDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="/logout" element={<Logout />} />

        {/* Si la ruta no existe, lo mandamos al inicio público */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}
