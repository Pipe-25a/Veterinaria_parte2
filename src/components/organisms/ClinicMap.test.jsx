import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ClinicMap } from './ClinicMap'

describe('ClinicMap', () => {
    it('no muestra un mapa sin una dirección verificada', () => {
        const { container } = render(<ClinicMap address="" />)

        expect(container).toBeEmptyDOMElement()
    })

    it('usa la dirección recibida para formar el mapa', () => {
        render(<ClinicMap address="Rancagua, Chile" />)

        expect(screen.getByTitle('Mapa de ubicación: Rancagua, Chile'))
            .toHaveAttribute('src', 'https://www.google.com/maps?q=Rancagua%2C%20Chile&output=embed')
    })
})
