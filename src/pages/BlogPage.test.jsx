import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('../components/templates/MainLayout', () => ({
    MainLayout: ({ children }) => <div>{children}</div>,
}))

import { BlogPage } from './BlogPage'

describe('BlogPage', () => {
    it('presenta dos artículos con fecha, resumen y contenido', () => {
        render(<BlogPage />)

        const articles = screen.getAllByRole('article')
        expect(articles).toHaveLength(2)
        expect(within(articles[0]).getByRole('heading', {
            name: 'Pequeños hábitos para el bienestar diario',
        })).toBeInTheDocument()
        expect(within(articles[0]).getByText(/Agua fresca, actividad/)).toBeInTheDocument()
        expect(within(articles[0]).getByText(/Mantén agua limpia disponible/)).toBeInTheDocument()
        expect(within(articles[0]).getByText('18 de noviembre de 2026').tagName).toBe('TIME')
        expect(within(articles[1]).getByRole('heading', {
            name: 'Por qué conviene planificar controles preventivos',
        })).toBeInTheDocument()
        expect(within(articles[1]).getByText(/Anota fechas de controles/)).toBeInTheDocument()
    })
})
