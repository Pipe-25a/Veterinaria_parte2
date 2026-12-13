import { useEffect, useState } from 'react'
import { usePageTitle } from '../../hooks/usePageTitle'
import { CatalogTemplate } from '../../components/templates/CatalogTemplate'
import { CrudSection } from '../../components/organisms/CrudSection'
import {
    getAllUsers,
    getAllRoles,
    createUser,
    updateUser,
    deactivateUser,
    reactivateUser,
} from '../../services/userService'
import { obtenerMensajeError } from '../../services/api'
import { validateEmail, validatePassword } from '../../utils/rules'

// Definimos las columnas (incluimos el estado Activo y Rol)
const COLUMNS = [
    { key: 'username', header: 'Nombre' },
    { key: 'email', header: 'Correo' },
    { key: 'roleName', header: 'Rol' },
    { key: 'active', header: 'Estado', render: (val) => val ? 'Activo' : 'Inactivo' },
]

export function AdminUsersPage() {
    usePageTitle('Gestión de Usuarios')

    const [users, setUsers] = useState([])
    const [roles, setRoles] = useState([])
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(true)

    const loadData = async () => {
        try {
            const [usersData, rolesData] = await Promise.all([getAllUsers(), getAllRoles()])

            const usersWithRoles = usersData.map(u => {
                const roleObj = rolesData.find(r => r.idRole === u.roleId)
                return {
                    ...u,
                    roleName: roleObj ? roleObj.name : 'Sin Rol'
                }
            })

            setUsers(usersWithRoles)
            setRoles(rolesData)
            setError('')
        } catch (err) {
            setError(obtenerMensajeError(err))
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        let active = true
        queueMicrotask(() => {
            if (active) loadData()
        })
        return () => {
            active = false
        }
    }, [])

    // Generamos dinámicamente las opciones del Select de roles
    const FIELDS = [
        { name: 'username', label: 'Nombre de Usuario', required: true },
        { name: 'email', label: 'Email', type: 'email', required: true },
        {
            name: 'password',
            label: 'Contraseña (solo para crear)',
            type: 'password',
            required: false // Al editar no es obligatoria
        },
        {
            name: 'roleId',
            label: 'Rol',
            required: true,
            options: roles.map(r => ({ value: r.idRole, label: r.name }))
        },
    ]

    const handleCreate = async (formData) => {
        setError('')

        const passwordError = validatePassword(formData.password)
        const emailError = validateEmail(formData.email)
        if (passwordError || emailError) {
            const message = passwordError || emailError
            setError(message)
            return { ok: false, error: message }
        }

        // Buscamos el ID del rol CLIENTE por defecto
        const clienteRole = roles.find(r => r.name === 'CLIENTE')
        const finalRoleId = formData.roleId || (clienteRole ? clienteRole.idRole : null)

        try {
            await createUser({
                username: formData.username,
                email: formData.email,
                password: formData.password,
                roleId: finalRoleId
            })
            setError('')
            loadData()
            return { ok: true }
        } catch (err) {
            setError(obtenerMensajeError(err))
            return { ok: false }
        }
    }

    const handleUpdate = async (id, formData) => {
        setError('')

        const emailError = validateEmail(formData.email)
        if (emailError) {
            setError(emailError)
            return { ok: false, error: emailError }
        }

        // Si por alguna razón el rol viene vacío en la edición, forzamos CLIENTE
        const clienteRole = roles.find(r => r.name === 'CLIENTE')
        const finalRoleId = formData.roleId || (clienteRole ? clienteRole.idRole : null)

        try {
            await updateUser(id, {
                username: formData.username,
                email: formData.email,
                roleId: finalRoleId
            })
            setError('')
            loadData()
            return { ok: true }
        } catch (err) {
            setError(obtenerMensajeError(err))
            return { ok: false }
        }
    }

    const handleDelete = async (id) => {
        try {
            await deactivateUser(id)
            setError('')
            loadData() // Al recargar, el usuario desactivado ya no pasará el filtro
            return { ok: true }
        } catch (err) {
            setError(obtenerMensajeError(err))
            return { ok: false }
        }
    }

    const handleReactivate = async (id) => {
        try {
            await reactivateUser(id)
            setError('')
            await loadData()
        } catch (err) {
            setError(obtenerMensajeError(err))
        }
    }

    return (
        <CatalogTemplate title="Gestión de Usuarios" subtitle="Administra a los usuarios del sistema.">

            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            {loading && <p role="status">Cargando usuarios...</p>}
            <CrudSection
                title="Tabla de Usuarios"
                columns={COLUMNS}
                rows={users}
                idKey="idUser"
                fields={FIELDS}
                actions={['create', 'edit', 'delete', 'reactivate']}
                labels={{
                    create: 'Crear Usuario',
                    edit: 'Editar Usuario',
                    delete: 'Desactivar',
                    reactivate: 'Reactivar',
                    deleteConfirmationTitle: 'Desactivar Usuario',
                    confirmDelete: 'Sí, desactivar',
                    deleteConfirmationMessage: '¿Estás seguro de que deseas desactivar este usuario?',
                }}
                onCreate={handleCreate}
                onUpdate={handleUpdate}
                onDelete={handleDelete}
                onReactivate={handleReactivate}
            />
        </CatalogTemplate>
    )
}