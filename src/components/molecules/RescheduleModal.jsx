import { useState } from 'react'
import { Modal } from 'react-bootstrap'
import { FormField } from './FormField'
import { Button } from '../atoms/Button'

export function RescheduleModal({ show, onHide, onConfirm, appointment }) {
    const [date, setDate] = useState(appointment?.date ?? '')
    const [time, setTime] = useState(appointment?.time ?? '')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const today = new Date()
    today.setMinutes(today.getMinutes() - today.getTimezoneOffset())
    const minDate = today.toISOString().slice(0, 10)

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (loading) return
        if (!date || !time) {
            setError('Selecciona una fecha y una hora.')
            return
        }
        if (date < minDate) {
            setError('La fecha no puede estar en el pasado.')
            return
        }

        setError('')
        setLoading(true)
        try {
            const result = await onConfirm(appointment.id, date, time)
            if (!result?.ok && result?.error) setError(result.error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <Modal show={show} onHide={onHide} centered>
            <Modal.Header closeButton>
                <Modal.Title>Reagendar Cita</Modal.Title>
            </Modal.Header>
            <form onSubmit={handleSubmit}>
                <Modal.Body>
                    {error && <div className="alert alert-danger" role="alert">{error}</div>}
                    <p className="text-muted mb-3">
                        Selecciona la nueva fecha y hora para la cita de <strong>{appointment?.petName}</strong>.
                    </p>
                    <FormField
                        id="reschedule-date"
                        label="Nueva fecha"
                        type="date"
                        min={minDate}
                        value={date}
                        onChange={(e) => {
                            setDate(e.target.value)
                            setError('')
                        }}
                        required
                    />
                    <FormField
                        id="reschedule-time"
                        label="Nueva hora"
                        type="time"
                        value={time}
                        onChange={(e) => {
                            setTime(e.target.value)
                            setError('')
                        }}
                        required
                    />
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={onHide} disabled={loading}>
                        Cancelar
                    </Button>
                    <Button type="submit" variant="primary" disabled={loading}>
                        {loading ? 'Guardando...' : 'Guardar Cambios'}
                    </Button>
                </Modal.Footer>
            </form>
        </Modal>
    )
}