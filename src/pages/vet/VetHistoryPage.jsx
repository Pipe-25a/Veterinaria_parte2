import { useState, useEffect, useCallback } from 'react'
import { CatalogTemplate } from '../../components/templates/CatalogTemplate'
import { FormField } from '../../components/molecules/FormField'
import { Button } from '../../components/atoms/Button'
import { Table } from '../../components/atoms/Tables'
import { getVetHistory, getVetRecords, createVetHistory } from '../../services/vetService'
import { validateVetHistory } from '../../utils/validationVet'
import { usePageTitle } from '../../hooks/usePageTitle'
import { formatDate } from '../../utils/formatDate'
import { Alert } from 'react-bootstrap'

const INITIAL_FORM = {
    petId: '',
    type: '',
    diagnosis: '',
    treatment: '',
}

const COLUMNS = [
    { key: 'pet', header: 'Mascota' },
    { key: 'species', header: 'Especie' },
    { key: 'dueno', header: 'Dueño' },
    { key: 'type', header: 'Tipo' },
    { key: 'date', header: 'Fecha', render: (value) => formatDate(value) },
    { key: 'diagnosis', header: 'Diagnóstico' },
]

export function VetHistoryPage(props) {
    usePageTitle('Historial Clínico')
    const [history, setHistory] = useState([])
    const [pets, setPets] = useState([])
    const [formData, setFormData] = useState(INITIAL_FORM)
    const [errors, setErrors] = useState({})
    const [message, setMessage] = useState({ text: '', type: '' })
    const [historyError, setHistoryError] = useState('')
    const [formError, setFormError] = useState('')
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)

    const loadData = useCallback(async () => {
        const [historyResult, petsResult] = await Promise.all([
            getVetHistory(),
            getVetRecords(),
        ])

        if (!historyResult.ok || !petsResult.ok) {
            setHistory([])
            setPets([])
            setHistoryError(historyResult.error || petsResult.error)
            setLoading(false)
            return false
        }

        setHistoryError('')
        const petsById = new Map(
            petsResult.records.map((pet) => [String(pet.id), pet]),
        )
        setHistory(historyResult.history.map((attention) => {
            const pet = petsById.get(String(attention.petId))
            return {
                ...attention,
                pet: attention.pet || pet?.pet || '',
                species: attention.species || pet?.species || '',
                dueno: attention.dueno || pet?.dueno || '',
            }
        }))
        setPets(petsResult.records)
        setLoading(false)
        return true
    }, [])

    useEffect(() => {
        let active = true
        queueMicrotask(() => {
            if (active) loadData()
        })
        return () => {
            active = false
        }
    }, [loadData])

    const handleChange = (event) => {
        const { name, value } = event.target
        setFormData((previous) => ({ ...previous, [name]: value }))
        setErrors((previous) => ({
            ...previous,
            [name === 'petId' ? 'pet' : name]: '',
        }))
        setFormError('')
        setMessage({ text: '', type: '' })
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        const selectedPet = pets.find((pet) => String(pet.id) === formData.petId)
        const { errors: validationErrors, isValid } = validateVetHistory({
            pet: selectedPet?.pet,
            species: selectedPet?.species,
            type: formData.type,
            diagnosis: formData.diagnosis,
        })
        setErrors(validationErrors)
        if (!isValid || !selectedPet) {
            if (!selectedPet) {
                setErrors((previous) => ({
                    ...previous,
                    pet: 'Debes seleccionar una mascota',
                }))
            }
            return
        }

        setSaving(true)
        setFormError('')
        setMessage({ text: '', type: '' })
        const result = await createVetHistory({
            petId: selectedPet.id,
            type: formData.type,
            diagnosis: formData.diagnosis,
            treatment: formData.treatment,
        })
        if (!result.ok) {
            setFormError(result.error)
            setSaving(false)
            return
        }

        setFormData(INITIAL_FORM)
        setErrors({})
        const refreshed = await loadData()
        setMessage({
            text: refreshed
                ? 'Atención registrada correctamente.'
                : 'Atención registrada, pero no se pudo actualizar la lista.',
            type: refreshed ? 'success' : 'warning',
        })
        setSaving(false)
    }

    return (
        <CatalogTemplate
            title={props.title ?? 'Historial Clínico'}
            subtitle={props.subtitle ?? 'Consulta las atenciones registradas.'}
        >
            <div className="card shadow-sm mb-4">
                <div className="card-body">
                    <h2 className="h5 card-title mb-3">Registrar atención</h2>
                    {formError && <Alert variant="danger" role="alert">{formError}</Alert>}
                    {message.text && <Alert variant={message.type} role="alert">{message.text}</Alert>}

                    <form onSubmit={handleSubmit} noValidate>
                        <p className="text-muted">La fecha de registro se asigna automáticamente.</p>
                        <div className="row">
                            <div className="col-md-6">
                                <FormField
                                    id="petId"
                                    label="Mascota"
                                    options={pets.map((pet) => ({
                                        value: String(pet.id),
                                        label: `${pet.pet} (${pet.species})`,
                                    }))}
                                    placeholder={loading ? 'Cargando mascotas...' : 'Selecciona una mascota'}
                                    value={formData.petId}
                                    onChange={handleChange}
                                    error={errors.pet}
                                    required
                                    disabled={loading || pets.length === 0 || saving}
                                />
                            </div>
                            <div className="col-md-6">
                                <FormField
                                    id="type"
                                    label="Tipo de atención"
                                    options={['Consulta', 'Vacunación', 'Cirugía', 'Urgencia']}
                                    placeholder="Selecciona un tipo"
                                    value={formData.type}
                                    onChange={handleChange}
                                    error={errors.type}
                                    required
                                    disabled={saving}
                                />
                            </div>
                        </div>

                        <FormField
                            id="diagnosis"
                            label="Diagnóstico"
                            as="textarea"
                            rows={3}
                            value={formData.diagnosis}
                            onChange={handleChange}
                            error={errors.diagnosis}
                            required
                            disabled={saving}
                        />
                        <FormField
                            id="treatment"
                            label="Tratamiento"
                            as="textarea"
                            rows={3}
                            value={formData.treatment}
                            onChange={handleChange}
                            disabled={saving}
                        />

                        <Button type="submit" variant="success" disabled={loading || saving || pets.length === 0}>
                            {saving ? 'Guardando...' : 'Guardar en historial'}
                        </Button>
                    </form>
                </div>
            </div>

            <div className="card shadow-sm">
                <div className="card-body">
                    <h2 className="h5 card-title mb-3">Historial de atenciones</h2>
                    {loading && <p role="status">Cargando historial clínico...</p>}
                    {historyError && <Alert variant="danger" role="alert">{historyError}</Alert>}
                    {!loading && !historyError && (
                        <Table
                            columns={COLUMNS}
                            rows={history}
                            rowKey="id"
                            striped
                            hover
                            responsive
                            emptyText="No hay registros."
                        />
                    )}
                </div>
            </div>
        </CatalogTemplate>
    )
}
