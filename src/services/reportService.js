import { api, obtenerMensajeError } from './api'

const reportEndpoints = () => ({
  // Rutas exactas según ReportController.java
  attentionsByPeriod: '/reports/attentions/by-period',
  attentionsByStatus: '/reports/attentions/by-status',
  newPatients: '/reports/new-patients',
})

const normalizeReportData = (data, reportType) => {
  if (!Array.isArray(data)) {
    return { ok: false, error: 'La API devolvió un formato de reporte inválido.' }
  }
  if (reportType === 'period') {
    // El backend devuelve una fila por atención: se agrupan por día
    const totals = new Map()
    data.forEach((item) => {
      const period = item.period ?? item.createdAt?.split('T')[0] ?? ''
      totals.set(period, (totals.get(period) ?? 0) + Number(item.count ?? 1))
    })
    return { ok: true, rows: [...totals].map(([period, count]) => ({ id: period, period, count })) }
  }
  if (reportType === 'status') {
    return { ok: true, rows: data.map((item, index) => ({ id: item.id ?? item.status ?? index, status: item.status ?? '', count: Number(item.count ?? 0) })) }
  }
  return { ok: true, rows: data.map((item, index) => ({ id: item.idPet ?? item.id ?? index, name: item.name ?? '', date: item.firstAppointmentAt?.split('T')[0] ?? item.createdAt ?? '', species: item.species ?? '' })) }
}

const toReportParams = ({ startDate, endDate, status }) => {
  // 👇 SI NO HAY FECHAS, PONEMOS UN RANGO POR DEFECTO (Últimos 30 días)
  const today = new Date();
  const lastMonth = new Date();
  lastMonth.setDate(today.getDate() - 30);

  const formatDate = (date) => date.toISOString().split('T')[0];

  return {
    from: startDate || formatDate(lastMonth),
    to: endDate || formatDate(today),
    ...(status && { status }),
  };
}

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

export const getAttentionsByPeriod = (filters) => getReport(reportEndpoints().attentionsByPeriod, 'period', filters)
export const getAttentionsByStatus = (filters) => getReport(reportEndpoints().attentionsByStatus, 'status', filters)
export const getNewPatients = (filters) => getReport(reportEndpoints().newPatients, 'patients', filters)