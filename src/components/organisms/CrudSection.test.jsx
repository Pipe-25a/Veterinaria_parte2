import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('react-bootstrap', async () => {
    const React = await import('react')
    const Modal = ({ show, children }) => show
        ? React.createElement('div', { role: 'dialog' }, children)
        : null
    Modal.Header = ({ children }) => React.createElement('header', null, children)
    Modal.Title = ({ children }) => React.createElement('h2', null, children)
    Modal.Body = ({ children }) => React.createElement('div', null, children)
    Modal.Footer = ({ children }) => React.createElement('footer', null, children)
    return { Modal }
})

vi.mock('../molecules/ConfirmModal', () => ({
    ConfirmModal: ({ show, onConfirm, confirmText }) => show
        ? <div role="dialog">
            <button type="button" onClick={onConfirm}>{confirmText}</button>
        </div>
        : null,
}))

import { CrudSection } from './CrudSection'

const props = {
    title: 'Usuarios',
    columns: [{ key: 'name', header: 'Nombre' }],
    rows: [{ id: 1, name: 'Ana' }],
    fields: [{ name: 'name', label: 'Nombre' }],
    actions: ['create', 'edit', 'delete'],
    onCreate: vi.fn(),
    onUpdate: vi.fn(),
    onDelete: vi.fn(),
}

beforeEach(() => {
    vi.clearAllMocks()
})

describe('CrudSection', () => {
    it('crea un registro con el formulario y cierra el diálogo tras el éxito', async () => {
        props.onCreate.mockResolvedValue({ ok: true })
        render(<CrudSection {...props} />)

        fireEvent.click(screen.getByRole('button', { name: 'Crear Nuevo' }))
        const dialog = screen.getByRole('dialog')
        fireEvent.change(within(dialog).getByLabelText('Nombre'), {
            target: { name: 'name', value: 'Nina' },
        })
        fireEvent.click(within(dialog).getByRole('button', { name: 'Guardar' }))

        await waitFor(() => expect(props.onCreate).toHaveBeenCalledWith({ name: 'Nina' }))
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    })

    it('edita con el id correcto y mantiene abierto el diálogo cuando falla', async () => {
        props.onUpdate.mockResolvedValue({ ok: false, error: 'No guardado' })
        render(<CrudSection {...props} />)

        const row = screen.getByRole('row', { name: /Ana/ })
        fireEvent.click(within(row).getByRole('button', { name: 'Editar' }))
        const dialog = screen.getByRole('dialog')
        fireEvent.change(within(dialog).getByLabelText('Nombre'), {
            target: { name: 'name', value: 'Ana López' },
        })
        fireEvent.click(within(dialog).getByRole('button', { name: 'Guardar' }))

        await waitFor(() => expect(props.onUpdate).toHaveBeenCalledWith(1, {
            id: 1,
            name: 'Ana López',
        }))
        expect(within(dialog).getByText('No guardado')).toBeInTheDocument()
        expect(screen.getByRole('dialog')).toBeInTheDocument()
    })

    it('mantiene ceros y normaliza booleanos para opciones de select', () => {
        render(
            <CrudSection
                {...props}
                rows={[{ id: 2, name: 'Servicio', price: 0, featured: false }]}
                fields={[
                    { name: 'price', label: 'Precio', type: 'number' },
                    {
                        name: 'featured',
                        label: 'Destacado',
                        options: [
                            { value: 'true', label: 'Sí' },
                            { value: 'false', label: 'No' },
                        ],
                    },
                ]}
            />,
        )

        fireEvent.click(within(screen.getByRole('row', { name: /Servicio/ })).getByRole('button', { name: 'Editar' }))
        const dialog = screen.getByRole('dialog')
        expect(within(dialog).getByLabelText('Precio')).toHaveValue(0)
        expect(within(dialog).getByLabelText('Destacado')).toHaveValue('false')
    })

    it('limpia errores anteriores al abrir un nuevo formulario', async () => {
        props.onUpdate.mockResolvedValue({ ok: false, error: 'No guardado' })
        render(<CrudSection {...props} />)

        fireEvent.click(within(screen.getByRole('row', { name: /Ana/ })).getByRole('button', { name: 'Editar' }))
        fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Guardar' }))
        expect(await screen.findByText('No guardado')).toBeInTheDocument()

        fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancelar' }))
        fireEvent.click(screen.getByRole('button', { name: 'Crear Nuevo' }))
        expect(screen.queryByText('No guardado')).not.toBeInTheDocument()
    })

    it('solicita confirmación antes de eliminar el registro seleccionado', () => {
        render(<CrudSection {...props} />)

        const row = screen.getByRole('row', { name: /Ana/ })
        fireEvent.click(within(row).getByRole('button', { name: 'Eliminar' }))
        fireEvent.click(screen.getByRole('button', { name: 'Sí, eliminar' }))

        expect(props.onDelete).toHaveBeenCalledWith(1)
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
})
