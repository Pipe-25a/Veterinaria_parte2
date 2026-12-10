import { usePageTitle } from '../../hooks/usePageTitle'
import { ReportsDashboard } from '../../components/organisms/ReportsDashboard'

export function AdminReportsPage() {
    usePageTitle('Reportes')
    return (
        <ReportsDashboard
            title="Reportes de la clínica"
            subtitle="Consulta las atenciones y los pacientes nuevos por período y estado."
        />
    )
}
