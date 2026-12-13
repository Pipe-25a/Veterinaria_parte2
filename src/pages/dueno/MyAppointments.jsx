import { useCallback, useEffect, useState } from 'react'
import { usePageTitle } from '../../hooks/usePageTitle'
import { PageHeader } from '../../components/molecules/PageHeader'
import { Table } from '../../components/atoms/Tables'
import { RescheduleModal } from '../../components/molecules/RescheduleModal'
import { AppointmentRow } from '../../components/molecules/AppointmentRow'
import { ConfirmModal } from '../../components/molecules/ConfirmModal'
import {
    getMyAppointments,
    cancelAppointment,
    rescheduleAppointment,
    getFriendlyAppointmentError,
} from '../../services/appointmentService'
import { getMyPets } from '../../services/petService'

export function MyAppointments() {
    usePageTitle('Mis Citas')

    const [appointments, setAppointments] = useState([])
    const [petsById, setPetsById] = useState(new Map())
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [showReschedule, setShowReschedule] = useState(false)
    const [selectedApp, setSelectedApp] = useState(null)

    const [showCancelModal, setShowCancelModal] = useState(false)
    const [appToCancel, setAppToCancel] = useState(null)

    const fetchAppointments = useCallback(async () => {
        const [appsResult, petsResult] = await Promise.all([
            getMyAppointments(),
            getMyPets(),
        ])

        if (!appsResult.ok) return { ok: false, error: appsResult.error }

        const sorted = [...appsResult.appointments].sort((a, b) =>
            `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`)
        )
        return {
            ok: true,
            appointments: sorted,
            petsById: petsResult.ok
                ? new Map(petsResult.pets.map((p) => [p.id, p]))
                : null,
        }
    }, [])

    useEffect(() => {
        let active = true
        fetchAppointments().then((result) => {
            if (!active) return
            if (!result.ok) {
                setError(result.error)
                setLoading(false)
                return
            }
            if (result.petsById) setPetsById(result.petsById)
            setAppointments(result.appointments)
            setLoading(false)
        })
        return () => {
            active = false
        }
    }, [fetchAppointments])

    // Refresca la lista desde el backend sin recargar la página
    const refresh = useCallback(async () => {
        setLoading(true)
        const result = await fetchAppointments()
        if (!result.ok) {
            setError(result.error)
            setLoading(false)
            return
        }
        if (result.petsById) setPetsById(result.petsById)
        setAppointments(result.appointments)
        setLoading(false)
    }, [fetchAppointments])

    const handleCancelClick = (id) => {
        setAppToCancel(id)
        setShowCancelModal(true)
    }

    const confirmCancel = async () => {
        if (appToCancel) {
            const result = await cancelAppointment(appToCancel)
            if (!result.ok) {
                setError(getFriendlyAppointmentError(result))
            } else {
                setError('')
                refresh()
            }
        }
        setShowCancelModal(false)
        setAppToCancel(null)
    }

    const openReschedule = (app) => {
        setSelectedApp(app)
        setShowReschedule(true)
    }

    const handleRescheduleConfirm = async (id, newDate, newTime) => {
        const result = await rescheduleAppointment(id, newDate, newTime)
        if (!result.ok) {
            return { ...result, error: getFriendlyAppointmentError(result) }
        }
        setShowReschedule(false)
        setError('')
        refresh()
        return result
    }

    return (
        <>
            <PageHeader title="Mis Citas" subtitle="Historial de tus citas agendadas." />

            {error && <div className="alert alert-danger" role="alert">{error}</div>}

            <Table striped hover responsive>
                <thead>
                    <tr>
                        <th>Mascota</th>
                        <th>Servicio</th>
                        <th>Fecha</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {loading ? (
                        <tr>
                            <td colSpan={5} className="text-center py-4">
                                Cargando tus citas...
                            </td>
                        </tr>
                    ) : appointments.length === 0 ? (
                        <tr>
                            <td colSpan={5} className="text-center text-body-secondary py-4">
                                Aún no tienes citas agendadas.
                            </td>
                        </tr>
                    ) : (
                        appointments.map((app) => (
                            <AppointmentRow
                                key={app.id}
                                appointment={app}
                                pet={petsById.get(app.petId) ?? { name: app.petName || '—' }}
                                onReschedule={openReschedule}
                                onCancel={handleCancelClick}
                            />
                        ))
                    )}
                </tbody>
            </Table>

            <RescheduleModal
                key={`${selectedApp?.id ?? 'none'}-${showReschedule}`}
                show={showReschedule}
                onHide={() => setShowReschedule(false)}
                onConfirm={handleRescheduleConfirm}
                appointment={selectedApp}
            />

            <ConfirmModal
                show={showCancelModal}
                onHide={() => setShowCancelModal(false)}
                onConfirm={confirmCancel}
                title="Cancelar Cita"
                message="¿Estás seguro de que deseas cancelar esta cita? El horario quedará libre."
                variant="warning"
                confirmText="Sí, cancelar"
            />
        </>
    )
}