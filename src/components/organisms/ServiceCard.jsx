import { Text } from '../atoms/Text'
import { Table } from '../atoms/Tables'

const formatPrice = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
})

export function ServiceCard(props) {
  const columns = [
    {
      key: 'category',
      header: 'Categoría',
      render: (_, row) => row.categoryName ?? row.category ?? 'Sin categoría',
    },
    {
      key: 'service',
      header: 'Servicio',
      render: (_, row) => (
        <>
          <span>{row.name ?? row.service}</span>
          {row.description && (
            <small className="d-block text-muted">{row.description}</small>
          )}
        </>
      ),
    },
    {
      key: 'price',
      header: 'Precio desde',
      render: (value) => value === null ? 'Consultar' : formatPrice.format(value),
    }
  ]

  const services = props.services ?? props.servicios ?? []

  return (
    <section id="servicios" className="mb-4">
      <Text className="mb-3">Información sobre los servicios que se ofrecen:</Text>

      {props.loading && <p role="status">Cargando servicios...</p>}
      {props.error && <div className="alert alert-danger" role="alert">{props.error}</div>}
      <Table
        columns={columns}
        rows={services}
        bordered
        hover
        className="mb-4"
        emptyText="No hay servicios disponibles"
      />
    </section>
  )
}