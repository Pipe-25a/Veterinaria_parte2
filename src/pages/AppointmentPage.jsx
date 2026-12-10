import { useState } from 'react'
import { PageHeader } from '../components/molecules/PageHeader'
import { AppointmentForm } from '../components/organisms/AppointmentForm'
import { useAuth } from '../context/AuthContext'
import { bookAppointment } from '../services/appointmentService'
import { getMyPets, addPet } from '../services/petService'
import { usePageTitle } from '../hooks/usePageTitle'

export function AppointmentPage() {
    usePageTitle('Agendar cita')

    const { user } = useAuth()
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (data) => {
        setError('')
        setSuccess('')
        setLoading(true)

        try {
            const petsResult = await getMyPets()
            if (!petsResult.ok) {
                setError(petsResult.error)
                return { ok: false }
            }

            const petName = data.petName.trim()
            let pet = petsResult.pets.find(
                (p) => (p.name ?? '').toLowerCase() === petName.toLowerCase()
            )

            // Si la mascota no existe, la creamos automáticamente
            if (!pet) {
                const created = await addPet({
                    name: petName,
                    species: data.species,
                    breed: '',
                    age: 0,
                })

                if (!created.ok) {
                    setError(created.error || 'No se pudo registrar la mascota')
                    return { ok: false }
                }

                pet = created.pet
            }

            // El dueño sale del token en el backend, no se envía
            const result = await bookAppointment({
                petId: pet.id,
                serviceId: data.serviceId,
                date: data.date,
                time: data.time,
                type: data.service,
            })

            if (!result.ok) {
                setError(
                    result.status === 409
                        ? 'Ese horario ya está ocupado. Elige otro horario.'
                        : result.error
                )
                return { ok: false }
            }

            const code = result.appointment?.code
            setSuccess(
                `Cita agendada para ${pet.name} el ${data.date} a las ${data.time}.` +
                    (code ? ` Comprobante: ${code}.` : '')
            )
            return { ok: true }
        } finally {
            setLoading(false)
        }
    }

    return (
        <div>
            <PageHeader
                title={`Bienvenido/a ${user?.name ?? ''}`}
                subtitle="Ingresa los datos para agendar tu cita"
            />
            <div className="card shadow-sm">
                <div className="card-body">
                    <AppointmentForm
                        onSubmit={handleSubmit}
                        error={error}
                        success={success}
                        loading={loading}
                    />
                </div>
            </div>
        </div>
    )
}
