import { useCallback, useEffect, useState } from 'react'
import { usePageTitle } from '../../hooks/usePageTitle'
import { CatalogTemplate } from '../../components/templates/CatalogTemplate'
import { CrudSection } from '../../components/organisms/CrudSection'
import { Price } from '../../components/atoms/Price'
import {
    getServices,
    getServiceCategories,
    getMedications,
    getMedicationCategories,
    createService,
    updateService,
    deleteService,
    createServiceCategory,
    updateServiceCategory,
    deleteServiceCategory,
    createMedication,
    updateMedication,
    deleteMedication,
} from '../../services/catalogService'
import { validateMedication } from '../../utils/validationMedication'

const renderPrice = (value) => <Price value={value} />

const MEDICATION_COLUMNS = [
    { key: 'name', header: 'Producto' },
    { key: 'categoryName', header: 'Categoría' },
    { key: 'description', header: 'Descripción' },
    { key: 'price', header: 'Precio', className: 'text-end', render: renderPrice },
    { key: 'stock', header: 'Stock' },
    { key: 'active', header: 'Estado', render: (value) => value ? 'Activo' : 'Inactivo' },
]

const SERVICE_COLUMNS = [
    { key: 'name', header: 'Servicio' },
    { key: 'categoryName', header: 'Categoría' },
    { key: 'price', header: 'Precio', className: 'text-end', render: renderPrice },
    { key: 'featured', header: 'Destacado', render: (value) => value ? 'Sí' : 'No' },
]

const CATEGORY_COLUMNS = [
    { key: 'name', header: 'Categoría' },
    { key: 'description', header: 'Descripción' },
]

export function AdminCatalogPage() {
    usePageTitle('Gestión de Catálogo')

    const [services, setServices] = useState([])
    const [categories, setCategories] = useState([])
    const [medications, setMedications] = useState([])
    const [medicationCategories, setMedicationCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [medicationError, setMedicationError] = useState('')
    const [success, setSuccess] = useState('')

    const refreshCatalog = useCallback(async () => {
        const [servicesResult, categoriesResult, medicationsResult, medicationCategoriesResult] = await Promise.all([
            getServices(),
            getServiceCategories(),
            getMedications(),
            getMedicationCategories(),
        ])

        if (!servicesResult.ok || !categoriesResult.ok) {
            setError(servicesResult.ok ? categoriesResult.error : servicesResult.error)
            setLoading(false)
            return { catalogOk: false, medicationOk: false }
        }

        const categoryById = new Map(
            categoriesResult.categories.map((category) => [String(category.id), category.name]),
        )
        setServices(servicesResult.services.map((service) => ({
            ...service,
            categoryName: service.categoryName || categoryById.get(String(service.categoryId)) || '',
        })))
        setCategories(categoriesResult.categories)
        const medicationOk = medicationsResult.ok && medicationCategoriesResult.ok
        if (medicationCategoriesResult.ok) setMedicationCategories(medicationCategoriesResult.categories)
        setMedications(
            medicationsResult.ok
                ? medicationsResult.medications.map((medication) => ({
                    ...medication,
                    categoryName: medication.categoryName || (
                        medicationCategoriesResult.ok
                            ? medicationCategoriesResult.categories.find(
                                (category) => String(category.id) === String(medication.categoryId),
                            )?.name ?? ''
                            : ''
                    ),
                }))
                : [],
        )
        setMedicationError(
            medicationsResult.ok
                ? medicationCategoriesResult.ok ? '' : medicationCategoriesResult.error
                : medicationsResult.error,
        )
        setError('')
        setLoading(false)
        return { catalogOk: true, medicationOk }
    }, [])

    useEffect(() => {
        let active = true
        queueMicrotask(() => {
            if (active) refreshCatalog()
        })
        return () => {
            active = false
        }
    }, [refreshCatalog])

    const runMutation = async (action, message) => {
        setError('')
        setSuccess('')
        const result = await action()
        if (!result.ok) {
            setError(result.error)
            return result
        }

        const refreshed = await refreshCatalog()
        if (refreshed.catalogOk) setSuccess(message)
        return result
    }

    const runMedicationMutation = async (action, message, data) => {
        setMedicationError('')
        setSuccess('')
        if (data) {
            const validation = validateMedication(data)
            if (!validation.isValid) {
                const error = Object.values(validation.errors)[0]
                setMedicationError(error)
                return { ok: false, error, errors: validation.errors }
            }
        }

        const result = await action()
        if (!result.ok) {
            setMedicationError(result.error)
            return result
        }

        const refreshed = await refreshCatalog()
        if (refreshed.medicationOk) setSuccess(message)
        return result
    }

    const serviceFields = [
        { name: 'name', label: 'Nombre del servicio', required: true },
        { name: 'description', label: 'Descripción' },
        {
            name: 'categoryId',
            label: 'Categoría',
            required: true,
            options: categories.map((category) => ({
                value: String(category.id),
                label: category.name,
            })),
        },
        { name: 'price', label: 'Precio', type: 'number', required: true },
        {
            name: 'featured',
            label: 'Destacado',
            options: [
                { value: 'true', label: 'Sí' },
                { value: 'false', label: 'No' },
            ],
        },
    ]

    const categoryFields = [
        { name: 'name', label: 'Nombre de la categoría', required: true },
        { name: 'description', label: 'Descripción' },
    ]

    const medicationFields = [
        { name: 'name', label: 'Nombre', required: true },
        { name: 'description', label: 'Descripción' },
        {
            name: 'categoryId',
            label: 'Categoría',
            options: medicationCategories.map((category) => ({
                value: String(category.id),
                label: category.name,
            })),
        },
        { name: 'price', label: 'Precio', type: 'number', required: true },
        { name: 'stock', label: 'Stock', type: 'number' },
    ]

    return (
        <CatalogTemplate
            title="Gestión de Catálogo"
            subtitle="Administra las categorías y servicios ofrecidos por la clínica."
        >
            {loading ? (
                <p role="status">Cargando catálogo...</p>
            ) : (
                <>
                    {error && <div className="alert alert-danger" role="alert">{error}</div>}
                    {success && <div className="alert alert-success" role="alert">{success}</div>}

                    <CrudSection
                        title="Categorías de Servicios"
                        columns={CATEGORY_COLUMNS}
                        rows={categories}
                        fields={categoryFields}
                        actions={['create', 'edit', 'delete']}
                        labels={{ create: 'Crear Categoría', edit: 'Actualizar Categoría' }}
                        onCreate={(data) => runMutation(
                            () => createServiceCategory(data),
                            'Categoría creada.',
                        )}
                        onUpdate={(id, data) => runMutation(
                            () => updateServiceCategory(id, data),
                            'Categoría actualizada.',
                        )}
                        onDelete={(id) => runMutation(
                            () => deleteServiceCategory(id),
                            'Categoría eliminada.',
                        )}
                    />

                    <CrudSection
                        title="Servicios"
                        columns={SERVICE_COLUMNS}
                        rows={services}
                        fields={serviceFields}
                        actions={['create', 'edit', 'delete']}
                        labels={{ create: 'Crear Servicio', edit: 'Actualizar Servicio' }}
                        onCreate={(data) => runMutation(
                            () => createService(data),
                            'Servicio creado.',
                        )}
                        onUpdate={(id, data) => runMutation(
                            () => updateService(id, data),
                            'Servicio actualizado.',
                        )}
                        onDelete={(id) => runMutation(
                            () => deleteService(id),
                            'Servicio eliminado.',
                        )}
                    />

                    <CrudSection
                        title="Medicamentos y Vacunas en Stock"
                        columns={MEDICATION_COLUMNS}
                        rows={medications}
                        fields={medicationFields}
                        actions={['create', 'edit', 'delete']}
                        labels={{ create: 'Crear Medicamento', edit: 'Actualizar Medicamento' }}
                        onCreate={(data) => runMedicationMutation(
                            () => createMedication(data),
                            'Medicamento creado.',
                            data,
                        )}
                        onUpdate={(id, data) => runMedicationMutation(
                            () => updateMedication(id, data),
                            'Medicamento actualizado.',
                            data,
                        )}
                        onDelete={(id) => runMedicationMutation(
                            () => deleteMedication(id),
                            'Medicamento eliminado.',
                        )}
                    />
                    {medicationError && (
                        <div className="alert alert-danger" role="alert">{medicationError}</div>
                    )}
                </>
            )}
        </CatalogTemplate>
    )
}
