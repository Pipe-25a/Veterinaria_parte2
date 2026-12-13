import { useState, useEffect, useCallback } from 'react'
import { CatalogTemplate } from '../../components/templates/CatalogTemplate'
import { Table } from '../../components/atoms/Tables'
import { getVetRecords } from '../../services/vetService'
import { usePageTitle } from '../../hooks/usePageTitle'
import { formatDate } from '../../utils/formatDate'

const COLUMNS = [
    { key: 'pet', header: 'Mascota' },
    { key: 'species', header: 'Especie' },
    { key: 'dueno', header: 'Dueño' },
    { key: 'breed', header: 'Raza' },
    {
        key: 'age',
        header: 'Edad',
        render: (value) => (value !== '' && value !== undefined && value !== null ? `${value} años` : '-'),
    },
    { key: 'condition', header: 'Condición' },
    {
        key: 'lastAttention',
        header: 'Última atención',
        render: (attention) => attention?.date ? formatDate(attention.date) : 'Sin atenciones',
    },
    {
        key: 'lastAttentionDiagnosis',
        header: 'Diagnóstico reciente',
        render: (attention) => attention?.diagnosis || '—',
    },
]

export function VetRecordsPage(props) {
    usePageTitle('Gestión de Fichas Clínicas')
    const [records, setRecords] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const loadRecords = useCallback(async () => {
        const result = await getVetRecords()
        if (!result.ok) {
            setRecords([])
            setError(result.error)
            setLoading(false)
            return false
        }

        setRecords(result.records)
        setLoading(false)
        return true
    }, [])

    useEffect(() => {
        let active = true
        queueMicrotask(() => {
            if (active) loadRecords()
        })
        return () => {
            active = false
        }
    }, [loadRecords])

    return (
        <CatalogTemplate
            title={props.title ?? 'Gestión de Fichas Clínicas'}
            subtitle={props.subtitle ?? 'Administra las fichas de tus pacientes.'}
        >
            {loading && <p role="status">Cargando fichas clínicas...</p>}
            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            {!loading && !error && (
                <Table
                    columns={COLUMNS}
                    rows={records}
                    rowKey="id"
                    striped
                    hover
                    responsive
                    emptyText="No hay mascotas registradas."
                />
            )}
        </CatalogTemplate>
    )
}