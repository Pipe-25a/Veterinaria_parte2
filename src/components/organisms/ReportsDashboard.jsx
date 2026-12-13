import { useCallback, useEffect, useState } from 'react'
import { PageHeader } from '../molecules/PageHeader'
import { Table } from '../atoms/Tables'
import {
    getAttentionsByPeriod,
    getAttentionsByStatus,
    getNewPatients,
} from '../../services/reportService'
import { formatDate } from '../../utils/formatDate'

const EMPTY_REPORTS = {
    period: [],
    status: [],
    patients: [],
}
const INITIAL_FILTERS = { startDate: '', endDate: '', status: '' }

const PERIOD_COLUMNS = [
    { key: 'period', header: 'Período' },
    { key: 'count', header: 'Atenciones' },
]

const STATUS_COLUMNS = [
    { key: 'status', header: 'Estado' },
    { key: 'count', header: 'Atenciones' },
]

const PATIENT_COLUMNS = [
    { key: 'name', header: 'Paciente' },
    { key: 'species', header: 'Especie' },
    { key: 'date', header: 'Fecha de registro', render: (value) => formatDate(value) },
]

export function ReportsDashboard({ title, subtitle }) {
    const [filters, setFilters] = useState(INITIAL_FILTERS)
    const [reports, setReports] = useState(EMPTY_REPORTS)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const fetchReports = useCallback(async (activeFilters) => {
        const [periodResult, statusResult, patientsResult] = await Promise.all([
            getAttentionsByPeriod(activeFilters),
            getAttentionsByStatus(activeFilters),
            getNewPatients(activeFilters),
        ])

        const failedResult = [periodResult, statusResult, patientsResult].find((result) => !result.ok)
        if (failedResult) return { ok: false, error: failedResult.error }

        return {
            ok: true,
            reports: {
                period: periodResult.rows,
                // El backend no filtra por estado: se filtra aquí la tabla por estado
                status: statusResult.rows.filter((row) => !activeFilters.status
                    || String(row.status).toUpperCase() === activeFilters.status),
                patients: patientsResult.rows,
            },
        }
    }, [])

    useEffect(() => {
        let active = true
        fetchReports(INITIAL_FILTERS).then((result) => {
            if (!active) return
            if (result.ok) setReports(result.reports)
            else setError(result.error)
            setLoading(false)
        })
        return () => {
            active = false
        }
    }, [fetchReports])

    const handleFilterChange = (event) => {
        const { name, value } = event.target
        setFilters((previous) => ({ ...previous, [name]: value }))
    }

    const handleSubmit = (event) => {
        event.preventDefault()
        setLoading(true)
        setError('')
        fetchReports(filters).then((result) => {
            if (result.ok) setReports(result.reports)
            else setError(result.error)
            setLoading(false)
        })
    }

    return (
        <div>
            <PageHeader title={title} subtitle={subtitle} />

            <form className="card card-body mb-4" onSubmit={handleSubmit}>
                <p className="form-text">
                    Si no seleccionas fechas, los reportes muestran los últimos 30 días.
                </p>
                <div className="row g-3 align-items-end">
                    <div className="col-md-3">
                        <label htmlFor="report-start-date" className="form-label">Desde</label>
                        <input
                            id="report-start-date"
                            name="startDate"
                            type="date"
                            className="form-control"
                            value={filters.startDate}
                            onChange={handleFilterChange}
                        />
                    </div>
                    <div className="col-md-3">
                        <label htmlFor="report-end-date" className="form-label">Hasta</label>
                        <input
                            id="report-end-date"
                            name="endDate"
                            type="date"
                            className="form-control"
                            value={filters.endDate}
                            onChange={handleFilterChange}
                        />
                    </div>
                    <div className="col-md-3">
                        <label htmlFor="report-status" className="form-label">Estado</label>
                        <select
                            id="report-status"
                            name="status"
                            className="form-select"
                            value={filters.status}
                            onChange={handleFilterChange}
                        >
                            <option value="">Todos los estados</option>
                            <option value="PENDIENTE">Pendiente</option>
                            <option value="CONFIRMADA">Confirmada</option>
                            <option value="REAGENDADA">Reagendada</option>
                            <option value="CANCELADA">Cancelada</option>
                        </select>
                    </div>
                    <div className="col-md-3">
                        <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                            Aplicar filtros
                        </button>
                    </div>
                </div>
            </form>

            {loading && <p role="status">Cargando reportes...</p>}
            {error && <div className="alert alert-danger" role="alert">{error}</div>}

            {!loading && !error && (
                <>
                    <section className="mb-4">
                        <h2 className="h4">Atenciones por período</h2>
                        <Table
                            columns={PERIOD_COLUMNS}
                            rows={reports.period}
                            rowKey="id"
                            emptyText="No hay atenciones en este período."
                            striped
                            hover
                            responsive
                        />
                    </section>

                    <section className="mb-4">
                        <h2 className="h4">Atenciones por estado</h2>
                        <Table
                            columns={STATUS_COLUMNS}
                            rows={reports.status}
                            rowKey="id"
                            emptyText="No hay atenciones para los filtros seleccionados."
                            striped
                            hover
                            responsive
                        />
                    </section>

                    <section className="mb-4">
                        <h2 className="h4">Pacientes nuevos</h2>
                        <Table
                            columns={PATIENT_COLUMNS}
                            rows={reports.patients}
                            rowKey="id"
                            emptyText="No hay pacientes nuevos en este período."
                            striped
                            hover
                            responsive
                        />
                    </section>
                </>
            )}
        </div>
    )
}
