import { api, obtenerMensajeError } from './api'

// TODO(confirmar backend): confirmar estas rutas y parámetros con el contrato REST.
const reportEndpoints = () => ({
  attentionsByPeriod: '/reports/attentions/by-period',
  attentionsByStatus: '/reports/attentions/by-status',
  newPatients: '/reports/new-patients',
})

// TODO(confirmar backend): confirmar nombres de campos y forma de respuesta.
const normalizeReportData = (data, reportType) => {
  if (!Array.isArray(data)) {
    return { ok: false, error: 'La API devolvió un formato de reporte inválido.' }
  }

  if (reportType === 'period') {
    return {
      ok: true,
      rows: data.map((item, index) => ({
        id: item.id ?? item.period ?? index,
        period: item.period ?? '',
        count: Number(item.count ?? item.attentions ?? 0),
      })),
    }
  }

  if (reportType === 'status') {
    return {
      ok: true,
      rows: data.map((item, index) => ({
        id: item.id ?? item.status ?? index,
        status: item.status ?? '',
        count: Number(item.count ?? item.attentions ?? 0),
      })),
    }
  }

  return {
    ok: true,
    rows: data.map((item, index) => ({
      id: item.id ?? index,
      name: item.name ?? item.patientName ?? '',
      date: item.createdAt ?? item.date ?? '',
      species: item.species ?? '',
    })),
  }
}

const toReportParams = ({ startDate, endDate, status }) => ({
  ...(startDate && { startDate }),
  ...(endDate && { endDate }),
  ...(status && { status }),
})

const fail = (error) => ({
  ok: false,
  error: obtenerMensajeError(error),
  status: error.response?.status,
})

const getReport = async (endpoint, reportType, filters = {}) => {
  try {
    const { data } = await api.get(endpoint, { params: toReportParams(filters) })
    return normalizeReportData(data, reportType)
  } catch (error) {
    return fail(error)
  }
}

export const getAttentionsByPeriod = (filters) =>
  getReport(reportEndpoints().attentionsByPeriod, 'period', filters)

export const getAttentionsByStatus = (filters) =>
  getReport(reportEndpoints().attentionsByStatus, 'status', filters)

export const getNewPatients = (filters) =>
  getReport(reportEndpoints().newPatients, 'patients', filters)
