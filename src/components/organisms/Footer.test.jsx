import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Footer } from './Footer'

describe('Footer', () => {
  it('renderiza la información y enlaces recibidos', () => {
    render(
      <MemoryRouter>
        <Footer
          title="Clínica San Marcos"
          description="Atención veterinaria"
          contacts={[{ label: 'Correo', value: 'contacto@example.com', href: 'mailto:contacto@example.com' }]}
          quickLinks={[{ label: 'Inicio', to: '/' }]}
        />
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { name: 'Clínica San Marcos' })).toBeInTheDocument()
    expect(screen.getByText('Atención veterinaria')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Correo: contacto@example.com' })).toHaveAttribute(
      'href',
      'mailto:contacto@example.com'
    )
    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute('href', '/')
  })
})
