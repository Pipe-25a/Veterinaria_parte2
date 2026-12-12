import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AdminUsersPage } from './AdminUsersPage'

const mocks = vi.hoisted(() => ({
  getAllUsers: vi.fn(),
  getAllRoles: vi.fn(),
  createUser: vi.fn(),
  updateUser: vi.fn(),
  deactivateUser: vi.fn(),
}))

vi.mock('../../services/userService', () => mocks)

const user = {
  idUser: 'user-1',
  username: 'ana',
  email: 'ana@example.com',
  roleId: 'role-1',
  active: true,
}
const roles = [{ idRole: 'role-1', name: 'ADMIN' }]

describe('AdminUsersPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getAllUsers.mockResolvedValue([user])
    mocks.getAllRoles.mockResolvedValue(roles)
    mocks.createUser.mockResolvedValue({})
    mocks.updateUser.mockResolvedValue({})
    mocks.deactivateUser.mockResolvedValue({})
  })

  it('muestra la carga y los usuarios con su rol', async () => {
    let resolveUsers
    mocks.getAllUsers.mockReturnValueOnce(new Promise((resolve) => {
      resolveUsers = resolve
    }))
    render(<AdminUsersPage />)

    expect(screen.getByRole('status')).toHaveTextContent('Cargando usuarios...')
    resolveUsers([user])

    expect(await screen.findByText('ana')).toBeInTheDocument()
    expect(screen.getByText('ADMIN')).toBeInTheDocument()
  })

  it('muestra un error de API al cargar usuarios', async () => {
    mocks.getAllUsers.mockRejectedValueOnce({
      response: { status: 503, data: { message: 'Usuarios no disponibles' } },
    })
    render(<AdminUsersPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Usuarios no disponibles')
  })

  it('crea un usuario desde el formulario CRUD', async () => {
    render(<AdminUsersPage />)
    await screen.findByText('ana')
    await userEvent.click(screen.getByRole('button', { name: 'Crear Usuario' }))

    await userEvent.type(screen.getByLabelText(/Nombre de Usuario/), 'maria')
    await userEvent.type(screen.getByLabelText(/Email/), 'maria@example.com')
    await userEvent.type(screen.getByLabelText(/Contraseña/), 'password-123')
    fireEvent.change(screen.getByLabelText(/Rol/), { target: { value: 'role-1' } })
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(mocks.createUser).toHaveBeenCalledWith({
      username: 'maria',
      email: 'maria@example.com',
      password: 'password-123',
      roleId: 'role-1',
    })
  })
})
