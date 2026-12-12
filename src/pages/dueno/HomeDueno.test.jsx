import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { HomeDueno } from './HomeDueno'

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
}))

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'owner-1', name: 'Ana', role: 'dueno' } }),
}))

vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal()),
  useNavigate: () => mocks.navigate,
}))

describe('HomeDueno', () => {
  it('renderiza saludo y acceso rápido a las mascotas del dueño', () => {
    render(
      <MemoryRouter>
        <HomeDueno />
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { name: 'Hola, Ana' })).toBeInTheDocument()
    const petsLink = screen.getByRole('link', { name: 'Ver mascotas' })
    expect(petsLink).toHaveAttribute('href', '/dueno/mascotas')
    fireEvent.click(petsLink)
    expect(mocks.navigate).toHaveBeenCalledWith('/dueno/mascotas')
  })
})
