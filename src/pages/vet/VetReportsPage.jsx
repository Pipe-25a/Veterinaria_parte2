import { usePageTitle } from '../../hooks/usePageTitle'
import { ReportsDashboard } from '../../components/organisms/ReportsDashboard'

export function VetReportsPage() {
    usePageTitle('Reportes')
    return (
        <ReportsDashboard
            title="Reportes veterinarios"
            subtitle="Consulta las atenciones y los pacientes nuevos por período y estado."
        />
    )
}
