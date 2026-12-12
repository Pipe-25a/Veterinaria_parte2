import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { CatalogTemplate } from '../../components/templates/CatalogTemplate'
import { CrudSection } from '../../components/organisms/CrudSection'
import { getMyPets, addPet, updatePet, deletePet } from '../../services/petService'

const COLUMNS = [
  { key: 'name', header: 'Nombre' },
  { key: 'species', header: 'Especie' },
  { key: 'breed', header: 'Raza' },
  { key: 'age', header: 'Edad', render: (age) => `${age} años` },
]

const FIELDS = [
  { name: 'name', label: 'Nombre', required: true },
  { name: 'species', label: 'Especie', required: true },
  { name: 'breed', label: 'Raza' },
  { name: 'age', label: 'Edad', type: 'number', min: 0 },
]

const toFormRows = (pets) => pets.map((pet) => ({ ...pet, age: String(pet.age ?? 0) }))

export function MyPets() {
  usePageTitle('Mis Mascotas')
  const { user } = useAuth()
  const [pets, setPets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [ownershipWarning, setOwnershipWarning] = useState(false)

  const getOwnedPets = useCallback(async () => {
    const result = await getMyPets()
    if (!result.ok) return result

    const ownerId = user?.id
    const ownedPets = ownerId
      ? result.pets.filter((pet) => String(pet.ownerId) === String(ownerId))
      : []
    return {
      ok: true,
      pets: ownedPets,
      hasUnownedPets: !ownerId
        || result.pets.some((pet) => String(pet.ownerId) !== String(ownerId)),
    }
  }, [user?.id])

  useEffect(() => {
    let active = true
    getOwnedPets().then((result) => {
      if (!active) return
      if (!result.ok) setError(result.error)
      else {
        setPets(toFormRows(result.pets))
        setOwnershipWarning(result.hasUnownedPets)
      }
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [getOwnedPets])

  const refreshPets = async () => {
    setLoading(true)
    const result = await getOwnedPets()
    if (!result.ok) {
      setError(result.error)
      setLoading(false)
      return result
    }
    setPets(toFormRows(result.pets))
    setOwnershipWarning(result.hasUnownedPets)
    setLoading(false)
    return result
  }

  const runMutation = async (action, successMessage) => {
    setError('')
    setSuccess('')
    const result = await action()
    if (!result.ok) {
      setError(result.error)
      return result
    }

    if (result.pet && String(result.pet.ownerId) !== String(user?.id)) {
      const ownerError = 'El backend no asignó la mascota al dueño autenticado. Requiere soporte de propiedad por JWT.'
      setError(ownerError)
      return { ok: false, error: ownerError }
    }

    const refreshed = await refreshPets()
    if (!refreshed.ok) return refreshed
    setError('')
    setSuccess(successMessage)
    return result
  }

  const handleCreate = (data) => runMutation(() => addPet(data), 'Mascota agregada.')
  const handleUpdate = (id, data) => runMutation(() => updatePet(id, data), 'Mascota actualizada.')
  const handleDelete = (id) => runMutation(() => deletePet(id), 'Mascota eliminada.')

  return (
    <CatalogTemplate title="Mis Mascotas" subtitle="Administra los datos de tus mascotas.">
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {success && <div className="alert alert-success" role="status">{success}</div>}
      {ownershipWarning && (
        <div className="alert alert-warning" role="alert">
          El backend debe filtrar las mascotas y asignar su dueño desde el JWT.
        </div>
      )}
      {loading ? (
        <p role="status">Cargando mascotas...</p>
      ) : (
        <CrudSection
          title="Mascotas registradas"
          columns={COLUMNS}
          rows={pets}
          fields={FIELDS}
          actions={['create', 'edit', 'delete']}
          labels={{ create: 'Agregar Mascota', edit: 'Guardar Cambios' }}
          error={error}
          onCreate={handleCreate}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
        />
      )}
    </CatalogTemplate>
  )
}
