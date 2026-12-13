import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { SpeciesBadge } from './SpeciesBadge'

describe('SpeciesBadge', () => {
  it.each([
    ['turtle', 'Tortuga'],
    ['others', 'Otros'],
  ])('muestra la etiqueta en español para %s', (species, label) => {
    render(<SpeciesBadge species={species} />)

    expect(screen.getByText(label)).toBeInTheDocument()
  })
})
