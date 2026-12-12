import { useEffect, useState } from 'react'
import { usePageTitle } from '../../hooks/usePageTitle'
import { Price } from '../../components/atoms/Price'
import { CatalogTemplate } from '../../components/templates/CatalogTemplate'
import { CatalogTable } from '../../components/organisms/CatalogTable'
import {
    getServices,
    getServiceCategories,
    getMedications,
    getMedicationCategories,
} from '../../services/catalogService'

const renderPrice = (value) => <Price value={value} />

const SERVICE_COLUMNS = [
    { key: 'name', header: 'Servicio' },
    { key: 'categoryName', header: 'Categoría' },
    { key: 'price', header: 'Precio desde', className: 'text-end', render: renderPrice },
]

const MEDICATION_COLUMNS = [
    { key: 'name', header: 'Producto' },
    { key: 'categoryName', header: 'Categoría' },
    { key: 'description', header: 'Descripción' },
    { key: 'price', header: 'Precio', className: 'text-end', render: renderPrice },
    { key: 'stock', header: 'Stock' },
]

export function Services() {
    usePageTitle('Servicios y productos')

    const [services, setServices] = useState([])
    const [categories, setCategories] = useState([])
    const [medications, setMedications] = useState([])
    const [search, setSearch] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [medicationError, setMedicationError] = useState('')

    useEffect(() => {
        const loadCatalog = async () => {
            const [servicesResult, categoriesResult, medicationsResult, medicationCategoriesResult] = await Promise.all([
                getServices(),
                getServiceCategories(),
                getMedications(),
                getMedicationCategories(),
            ])

            if (!servicesResult.ok || !categoriesResult.ok) {
                setError(servicesResult.ok ? categoriesResult.error : servicesResult.error)
                setLoading(false)
                return
            }

            const categoryById = new Map(
                categoriesResult.categories.map((category) => [String(category.id), category.name]),
            )
            setServices(servicesResult.services.map((service) => ({
                ...service,
                categoryName: service.categoryName || categoryById.get(String(service.categoryId)) || '',
            })))
            setCategories(categoriesResult.categories)
            const medicationCategoryById = new Map(
                medicationCategoriesResult.ok
                    ? medicationCategoriesResult.categories.map((category) => [String(category.id), category.name])
                    : [],
            )
            setMedications(
                medicationsResult.ok
                    ? medicationsResult.medications.map((medication) => ({
                        ...medication,
                        categoryName: medication.categoryName
                            || medicationCategoryById.get(String(medication.categoryId))
                            || '',
                    }))
                    : [],
            )
            setMedicationError(
                medicationsResult.ok
                    ? medicationCategoriesResult.ok ? '' : medicationCategoriesResult.error
                    : medicationsResult.error,
            )
            setLoading(false)
        }

        loadCatalog()
    }, [])

    const normalizedSearch = search.trim().toLocaleLowerCase()
    const filteredServices = services.filter((service) => {
        const matchesSearch = !normalizedSearch
            || service.name.toLocaleLowerCase().includes(normalizedSearch)
            || service.description.toLocaleLowerCase().includes(normalizedSearch)
            || service.categoryName.toLocaleLowerCase().includes(normalizedSearch)
        const matchesCategory = !selectedCategory
            || String(service.categoryId) === selectedCategory
        return matchesSearch && matchesCategory
    })
    const featuredServices = services.filter((service) => service.featured)

    return (
        <CatalogTemplate
            title="Servicios y productos"
            subtitle="Consulta los servicios disponibles y filtra el catálogo."
        >
            {loading && <p role="status">Cargando servicios...</p>}
            {error && <div className="alert alert-danger" role="alert">{error}</div>}

            {!loading && !error && (
                <>
                    <CatalogTable
                        title="Servicios destacados"
                        description="Servicios recomendados por la clínica."
                        columns={SERVICE_COLUMNS}
                        rows={featuredServices}
                        emptyText="No hay servicios destacados disponibles."
                    />

                    <div className="row g-3 mb-4">
                        <div className="col-md-8">
                            <label htmlFor="service-search" className="form-label">Buscar servicio</label>
                            <input
                                id="service-search"
                                className="form-control"
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Nombre o descripción"
                            />
                        </div>
                        <div className="col-md-4">
                            <label htmlFor="service-category" className="form-label">Categoría</label>
                            <select
                                id="service-category"
                                className="form-select"
                                value={selectedCategory}
                                onChange={(event) => setSelectedCategory(event.target.value)}
                            >
                                <option value="">Todas las categorías</option>
                                {categories.map((category) => (
                                    <option key={category.id} value={String(category.id)}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <CatalogTable
                        title="Todos los servicios"
                        description="Valores referenciales, pueden variar según la mascota."
                        columns={SERVICE_COLUMNS}
                        rows={filteredServices}
                        emptyText="No hay servicios que coincidan con la búsqueda."
                    />
                </>
            )}

            {medicationError && (
                <div className="alert alert-danger" role="alert">{medicationError}</div>
            )}
            <CatalogTable
                title="Medicamentos y productos"
                description="Disponibilidad sujeta a stock."
                columns={MEDICATION_COLUMNS}
                rows={medications}
            />
        </CatalogTemplate>
    )
}
