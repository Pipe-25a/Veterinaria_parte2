import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ServiceCard } from './ServiceCard'

describe('ServiceCard', () => {
  it('muestra descripción secundaria, precio CLP y el fallback para precios nulos', () => {
    render(
      <ServiceCard
        services={[
          {
            id: 'service-1',
            categoryName: 'Consultas',
            name: 'Consulta general',
            description: 'Especie: Perro / Gato · Duración: 30 min',
            price: 15000,
          },
          {
            id: 'service-2',
            categoryName: 'Consultas',
            name: 'Control',
            description: '',
            price: null,
          },
        ]}
      />,
    )

    expect(screen.getByText('Consulta general')).toBeInTheDocument()
    expect(screen.getByText('Especie: Perro / Gato · Duración: 30 min')).toHaveClass('text-muted')
    expect(screen.getByText(new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
    }).format(15000))).toBeInTheDocument()
    expect(screen.getByText('Consultar')).toBeInTheDocument()
  })

  it('muestra Sin categoría si una fila no tiene categoría', () => {
    render(
      <ServiceCard
        services={[{ id: 'service-1', name: 'Consulta', price: 10000 }]}
      />,
    )

    expect(screen.getByText('Sin categoría')).toBeInTheDocument()
  })
})
