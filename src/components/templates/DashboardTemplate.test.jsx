import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DashboardTemplate } from './DashboardTemplate'

describe('DashboardTemplate', () => {
    it('mantiene la navegación móvil cerrada hasta que se solicita', () => {
        render(
            <DashboardTemplate
                sidebar={<a href="/panel" onClick={(event) => event.preventDefault()}>Sección del panel</a>}
            >
                <h1>Contenido</h1>
            </DashboardTemplate>,
        )

        const toggle = screen.getByRole('button', { name: 'Abrir menú' })
        const sidebar = document.getElementById('dashboard-sidebar')
        expect(toggle).toHaveAttribute('aria-expanded', 'false')
        expect(sidebar).not.toHaveClass('show')

        fireEvent.click(toggle)

        expect(screen.getByRole('button', { name: 'Cerrar menú' })).toHaveAttribute('aria-expanded', 'true')
        expect(sidebar).toHaveClass('show')
        fireEvent.click(screen.getByRole('link', { name: 'Sección del panel' }))
        expect(screen.getByRole('button', { name: 'Abrir menú' })).toHaveAttribute('aria-expanded', 'false')
    })
})
