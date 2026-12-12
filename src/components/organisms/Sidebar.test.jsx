import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AdminDashboard } from '../../pages/admin/AdminDashboard'
import { VetDashboard } from '../../pages/vet/VetDashboard'
import { DuenoDashboard } from '../../pages/dueno/DuenoDashboard'

vi.mock('../templates/DashboardTemplate', () => ({
  DashboardTemplate: ({ sidebar }) => sidebar,
}))

vi.mock('../../pages/admin/AdminHomePage', () => ({ AdminHomePage: () => null }))
vi.mock('../../pages/vet/VetHomePage', () => ({ VetHomePage: () => null }))
vi.mock('../../pages/dueno/HomeDueno', () => ({ HomeDueno: () => null }))

const dashboards = [
  {
    role: 'admin',
    path: '/admin',
    Dashboard: AdminDashboard,
    links: [
      ['Inicio', '/admin'],
      ['Gestión de Usuarios', '/admin/usuarios'],
      ['Catálogo y Stock', '/admin/catalogo'],
      ['Reportes', '/admin/reportes'],
    ],
  },
  {
    role: 'veterinario',
    path: '/vet',
    Dashboard: VetDashboard,
    links: [
      ['Inicio', '/vet'],
      ['Citas', '/vet/citas'],
      ['Historial', '/vet/historial'],
      ['Fichas', '/vet/fichas'],
      ['Reportes', '/vet/reportes'],
    ],
  },
  {
    role: 'cliente',
    path: '/dueno',
    Dashboard: DuenoDashboard,
    links: [
      ['Inicio', '/dueno'],
      ['Mis Mascotas', '/dueno/mascotas'],
      ['Mis citas', '/dueno/citas'],
      ['Agendar cita', '/dueno/citas/nueva'],
      ['Contacto', '/dueno/contacto'],
      ['Servicios y productos', '/dueno/servicios'],
    ],
  },
]

describe('Sidebar', () => {
  it.each(dashboards)('renderiza los enlaces existentes para $role', ({ role, path, Dashboard, links }) => {
    const basePath = role === 'cliente' ? '/dueno' : role === 'veterinario' ? '/vet' : '/admin'
    render(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={`${basePath}/*`} element={<Dashboard />} />
        </Routes>
      </MemoryRouter>
    )

    expect(screen.getByRole('navigation', { name: 'Navegación del panel' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Logo San Marcos' })).toBeInTheDocument()
    for (const [label, href] of links) {
      expect(screen.getByRole('link', { name: label })).toHaveAttribute('href', href)
    }
    expect(screen.getByRole('link', { name: /Ir al sitio público/ })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: /Cerrar Sesión/ })).toHaveAttribute('href', '/logout')
  })
})
