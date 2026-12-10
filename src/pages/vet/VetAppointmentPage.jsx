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
} from '../../services/appointmentService'
import { getPetById } from '../../services/petService'
import { usePageTitle } from '../../hooks/usePageTitle'

const friendlyError = (result) =>
    result.status === 409
        ? 'Ese horario ya está ocupado. Elige otro horario.'
        : result.error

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
        setLoading(true)
        const result = await getAllAppointments()
        if (!result.ok) {
            setAppointments([])
            setError(result.error)
            setLoading(false)
            return false
        }

        const petResults = await Promise.all(result.appointments.map(async (app) => {
            if (!app.petId) return { appointment: app, pet: null }
            const petResult = await getPetById(app.petId)
            if (!petResult.ok) {
                return {
                    appointment: app,
                    pet: { name: app.petName || '—' },
                    error: petResult.error,
                }
            }
            return { appointment: app, pet: petResult.pet }
        }))

        setAppointments(petResults.map(({ appointment, pet }) => ({ ...appointment, pet })))
        const petError = petResults.find((item) => item.error)?.error
        setError(petError || '')
        setLoading(false)
        return !petError
    }, [])

    useEffect(() => {
        refresh()
    }, [refresh])

    const handleConfirm = async (id) => {
        setError('')
        setSuccess('')
        const result = await confirmAppointment(id)
        if (!result.ok) return setError(friendlyError(result))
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
                setError(friendlyError(result))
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
            setError(friendlyError(result))
            return result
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
                show={showReschedule}
                onHide={() => setShowReschedule(false)}
                onConfirm={handleRescheduleConfirm}
                appointment={selectedApp}
            />
        </div>
    )
}