import { useEffect, useState } from 'react'
import { FormField } from '../molecules/FormField'
import { Select } from '../atoms/Select'
import { Button } from '../atoms/Button'
import { validationAppointment } from '../../utils/validationAppointment'
import { getServices } from '../../services/catalogService'

const SPECIES = [
    { value: 'Perro', label: 'Perro' },
    { value: 'Gato', label: 'Gato' },
    { value: 'Conejo', label: 'Conejo' },
    { value: 'Ave', label: 'Ave' },
    { value: 'Tortuga', label: 'Tortuga' },
    { value: 'Otros', label: 'Otros' },
]

const getTodayDate = () => {
    const today = new Date()
    today.setMinutes(today.getMinutes() - today.getTimezoneOffset())
    return today.toISOString().slice(0, 10)
}

export function AppointmentForm(props) {
    const [petName, setPetName] = useState('')
    const [species, setSpecies] = useState('')
    const [date, setDate] = useState('')
    const [time, setTime] = useState('')
    const [services, setServices] = useState([])
    const [serviceId, setServiceId] = useState('')
    const [servicesLoading, setServicesLoading] = useState(true)
    const [servicesError, setServicesError] = useState('')
    const [errors, setErrors] = useState({})

    useEffect(() => {
        let active = true
        const loadServices = async () => {
            const result = await getServices()
            if (!active) return
            if (!result.ok) {
                setServicesError(result.error)
                setServicesLoading(false)
                return
            }
            setServices(result.services)
            setServicesLoading(false)
        }

        loadServices()
        return () => {
            active = false
        }
    }, [])

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (servicesError || servicesLoading || services.length === 0) return

        // Pasamos species a la validación (extenderemos validationAppointment)
        const selectedService = services.find((item) => String(item.id) === serviceId)
        if (!selectedService) {
            setErrors((previous) => ({
                ...previous,
                service: 'Selecciona un servicio disponible.',
            }))
            return
        }
        const result = validationAppointment({ petName, species, date, time, service: serviceId })
        setErrors(result.errors)
        if (!result.isValid) return

        // Incluimos species en el onSubmit para que AppointmentPage la use
        const response = await props.onSubmit({
            petName,
            species,
            date,
            time,
            service: selectedService.name,
            serviceId: selectedService.id,
        })

        if (response?.ok) {
            setPetName('')
            setSpecies('')
            setDate('')
            setTime('')
            setServiceId('')
        }
    }

    return (
        <form onSubmit={handleSubmit} noValidate>
            {(servicesError || (!servicesLoading && services.length === 0)) && (
                <div className="alert alert-danger mb-3" role="alert">
                    {servicesError || 'No hay servicios disponibles.'}
                </div>
            )}
            {props.error && <div className="alert alert-danger mb-3" role="alert">{props.error}</div>}
            {props.success && <div className="alert alert-success mb-3" role="alert">{props.success}</div>}

            <FormField
                id="petName"
                label="Nombre de la mascota"
                type="text"
                placeholder="Ej: Bucky"
                value={petName}
                onChange={(e) => {
                    setPetName(e.target.value)
                    if (errors.petName) setErrors((prev) => ({ ...prev, petName: '' }))
                }}
                error={errors.petName}
            />

            <div className="mb-3">
                <label htmlFor="species" className="form-label">
                    Especie <span className="text-danger ms-1">*</span>
                </label>
                <Select
                    id="species"
                    value={species}
                    onChange={(e) => {
                        setSpecies(e.target.value)
                        if (errors.species) setErrors((prev) => ({ ...prev, species: '' }))
                    }}
                    options={SPECIES}
                    placeholder="Selecciona una especie"
                    invalid={Boolean(errors.species)}
                    aria-describedby={errors.species ? 'species-error' : undefined}
                    required
                />
                {errors.species && (
                    <div id="species-error" className="invalid-feedback d-block" role="alert">
                        {errors.species}
                    </div>
                )}
            </div>

            <FormField
                id="date"
                label="Fecha de la cita"
                type="date"
                min={getTodayDate()}
                value={date}
                onChange={(e) => {
                    setDate(e.target.value)
                    if (errors.date) setErrors((prev) => ({ ...prev, date: '' }))
                }}
                error={errors.date}
            />

            <FormField
                id="time"
                label="Hora de la cita"
                type="time"
                value={time}
                onChange={(e) => {
                    setTime(e.target.value)
                    if (errors.time) setErrors((prev) => ({ ...prev, time: '' }))
                }}
                error={errors.time}
            />

            <div className="mb-3">
                <label htmlFor="service" className="form-label">
                    Servicio <span className="text-danger ms-1">*</span>
                </label>
                <Select
                    id="service"
                    value={serviceId}
                    onChange={(e) => {
                        setServiceId(e.target.value)
                        if (errors.service) setErrors((prev) => ({ ...prev, service: '' }))
                    }}
                    options={services.map((item) => ({
                        value: String(item.id),
                        label: item.name,
                    }))}
                    placeholder={servicesLoading ? 'Cargando servicios...' : 'Selecciona un servicio'}
                    invalid={Boolean(errors.service)}
                    aria-describedby={errors.service ? 'service-error' : undefined}
                    disabled={servicesLoading || Boolean(servicesError) || services.length === 0}
                    required
                />
                {errors.service && (
                    <div id="service-error" className="invalid-feedback d-block" role="alert">
                        {errors.service}
                    </div>
                )}
            </div>

            <Button
                type="submit"
                disabled={props.loading || servicesLoading || Boolean(servicesError) || services.length === 0}
            >
                {props.loading ? 'Agendando...' : 'Agendar Cita'}
            </Button>
        </form>
    )
}