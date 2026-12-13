import { useState, useEffect, useCallback } from 'react'
import { PageHeader } from '../../components/molecules/PageHeader'
import { Table } from '../../components/atoms/Tables'
import { Card, Alert } from 'react-bootstrap'
import { AppointmentRow } from '../../components/molecules/AppointmentRow'
import { ConfirmModal } from '../../components/molecules/ConfirmModal'
import { RescheduleModal } from '../../components/molecules/RescheduleModal'
import {
    getAllAppointments,
    confirmAppointment,
    rescheduleAppointment,
    cancelAppointment,
    getFriendlyAppointmentError,
} from '../../services/appointmentService'
import { getPets } from '../../services/petService'
import { usePageTitle } from '../../hooks/usePageTitle'

export function VetAppointmentPage(props) {
    usePageTitle('Gestión de Citas')

    const [appointments, setAppointments] = useState([])
    const [loading, setLoading] = useState(true)
    const [statusFilter, setStatusFilter] = useState('all')
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const [showCancelModal, setShowCancelModal] = useState(false)
    const [appToCancel, setAppToCancel] = useState(null)
    const [showReschedule, setShowReschedule] = useState(false)
    const [selectedApp, setSelectedApp] = useState(null)

    const refresh = useCallback(async () => {
        const [result, petsResult] = await Promise.all([
            getAllAppointments(),
            getPets(),
        ])
        if (!result.ok) {
            setError(result.error)
            setLoading(false)
            return false
        }

        const petsById = new Map(
            petsResult.ok
                ? petsResult.pets.map((pet) => [String(pet.id), pet])
                : [],
        )
        setAppointments(result.appointments.map((appointment) => ({
            ...appointment,
            pet: petsById.get(String(appointment.petId))
                ?? (appointment.petName ? { name: appointment.petName } : null),
        })))
        setError(petsResult.ok ? '' : `No fue posible cargar las mascotas: ${petsResult.error}`)
        setLoading(false)
        return true
    }, [])

    useEffect(() => {
        let active = true
        queueMicrotask(() => {
            if (active) refresh()
        })
        return () => {
            active = false
        }
    }, [refresh])

    const handleConfirm = async (id) => {
        setError('')
        setSuccess('')
        const result = await confirmAppointment(id)
        if (!result.ok) return setError(getFriendlyAppointmentError(result))
        const reloaded = await refresh()
        if (reloaded) setSuccess('Cita confirmada.')
    }

    const handleCancelClick = (id) => {
        setAppToCancel(id)
        setShowCancelModal(true)
    }

    const confirmCancel = async () => {
        if (appToCancel) {
            setError('')
            setSuccess('')
            const result = await cancelAppointment(appToCancel)
            if (!result.ok) {
                setError(getFriendlyAppointmentError(result))
            } else {
                const reloaded = await refresh()
                if (reloaded) setSuccess('Cita cancelada.')
            }
        }
        setShowCancelModal(false)
        setAppToCancel(null)
    }

    const openReschedule = (appointment) => {
        setSelectedApp(appointment)
        setShowReschedule(true)
    }

    const handleRescheduleConfirm = async (id, newDate, newTime) => {
        setError('')
        setSuccess('')
        const result = await rescheduleAppointment(id, newDate, newTime)
        if (!result.ok) {
            return { ...result, error: getFriendlyAppointmentError(result) }
        }

        setShowReschedule(false)
        const reloaded = await refresh()
        if (reloaded) setSuccess('Cita reagendada.')
        return result
    }

    const filtered = statusFilter === 'all'
        ? appointments
        : appointments.filter((a) => a.status === statusFilter)

    return (
        <div>
            <PageHeader
                title={props.title ?? 'Agenda Médica'}
                subtitle={props.subtitle ?? 'Citas agendadas por los dueños.'}
            />
            {error && <Alert variant="danger" role="alert">{error}</Alert>}
            {success && <Alert variant="success" role="alert">{success}</Alert>}

            <Card className="shadow-sm">
                <Card.Body>
                    <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                        <Card.Title className="h5 m-0">Citas registradas</Card.Title>
                        <div>
                            <label htmlFor="appointment-status-filter" className="visually-hidden">
                                Filtrar citas por estado
                            </label>
                            <select
                                id="appointment-status-filter"
                                className="form-select form-select-sm w-auto"
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="all">Todos</option>
                                <option value="pending">Pendiente</option>
                                <option value="confirmed">Confirmada</option>
                                <option value="rescheduled">Reagendada</option>
                                <option value="cancelled">Cancelada</option>
                            </select>
                        </div>
                    </div>

                    <Table striped hover responsive>
                        <thead>
                            <tr>
                                <th>Dueño</th>
                                <th>Mascota</th>
                                <th>Tipo</th>
                                <th>Fecha</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="text-center text-body-secondary py-4">
                                        Cargando citas...
                                    </td>
                                </tr>
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-center text-body-secondary py-4">
                                        No hay citas registradas.
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((app) => (
                                    <AppointmentRow
                                        key={app.id}
                                        appointment={app}
                                        pet={app.pet}
                                        showOwner={true}
                                        onConfirm={handleConfirm}
                                        onReschedule={openReschedule}
                                        onCancel={handleCancelClick}
                                    />
                                ))
                            )}
                        </tbody>
                    </Table>
                </Card.Body>
            </Card>

            <ConfirmModal
                show={showCancelModal}
                onHide={() => setShowCancelModal(false)}
                onConfirm={confirmCancel}
                title="Cancelar Cita"
                message="¿Estás seguro de que deseas cancelar la cita de este paciente? El horario quedará libre."
                variant="warning"
                confirmText="Sí, cancelar cita"
            />
            <RescheduleModal
                key={`${selectedApp?.id ?? 'none'}-${showReschedule}`}
                show={showReschedule}
                onHide={() => setShowReschedule(false)}
                onConfirm={handleRescheduleConfirm}
                appointment={selectedApp}
            />
        </div>
    )
}