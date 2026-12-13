import { useState } from 'react'
import { PageHeader } from '../components/molecules/PageHeader'
import { AppointmentForm } from '../components/organisms/AppointmentForm'
import { useAuth } from '../context/useAuth'
import { bookAppointment } from '../services/appointmentService'
import { getMyPets } from '../services/petService'
import { usePageTitle } from '../hooks/usePageTitle'

const normalizeSpecies = (species) => {
    const value = String(species ?? '').trim().toLowerCase()
    return ({
        perro: 'dog',
        gato: 'cat',
        conejo: 'rabbit',
        ave: 'bird',
        tortuga: 'turtle',
        otros: 'others',
    })[value] ?? value
}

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
            const namedPets = petsResult.pets.filter(
                (pet) => (pet.name ?? '').trim().toLocaleLowerCase() === petName.toLocaleLowerCase(),
            )
            const matchingPets = namedPets.filter(
                (pet) => normalizeSpecies(pet.species) === normalizeSpecies(data.species),
            )

            if (matchingPets.length === 0) {
                setError(
                    namedPets.length
                        ? 'La especie no coincide con la mascota registrada.'
                        : 'No encontramos esa mascota. Regístrala primero en Mis Mascotas.',
                )
                return { ok: false }
            }
            if (matchingPets.length > 1) {
                setError('Hay varias mascotas con ese nombre y especie. Renombra una en Mis Mascotas antes de agendar.')
                return { ok: false }
            }
            const [pet] = matchingPets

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
