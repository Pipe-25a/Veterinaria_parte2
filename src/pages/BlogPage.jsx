import { usePageTitle } from '../hooks/usePageTitle'
import { MainLayout } from '../components/templates/MainLayout'
import { PageHeader } from '../components/molecules/PageHeader'

const POSTS = [
    {
        id: 'rutina-diaria',
        title: 'Pequeños hábitos para el bienestar diario',
        date: '2026-11-18',
        dateLabel: '18 de noviembre de 2026',
        summary: 'Agua fresca, actividad y observación cotidiana ayudan a cuidar a perros y gatos.',
        content: [
            'Mantén agua limpia disponible y ofrece una alimentación apropiada para la especie y etapa de vida de tu mascota. Los cambios de dieta conviene conversarlos con un profesional veterinario.',
            'Reserva momentos para jugar o pasear de acuerdo con sus necesidades. Observar su apetito, ánimo y rutina también ayuda a notar cambios que ameriten una consulta.',
        ],
    },
    {
        id: 'visitas-preventivas',
        title: 'Por qué conviene planificar controles preventivos',
        date: '2026-10-24',
        dateLabel: '24 de octubre de 2026',
        summary: 'Llevar un registro de controles y dudas facilita conversar sobre la salud de tu mascota.',
        content: [
            'Anota fechas de controles, tratamientos indicados y preguntas que quieras resolver. Un registro ordenado ayuda a compartir información útil durante una consulta.',
            'La frecuencia de las visitas y los cuidados preventivos dependen de cada animal. Consulta con un profesional para recibir recomendaciones adecuadas a su edad, especie y antecedentes.',
        ],
    },
]

export function BlogPage() {
    usePageTitle('Blog de cuidado de mascotas')

    return (
        <MainLayout>
            <div className="container py-4">
                <PageHeader
                    title="Consejos para el cuidado de mascotas"
                    subtitle="Lecturas generales para acompañar el bienestar de perros y gatos."
                />
                <div className="row g-4">
                    {POSTS.map((post) => (
                        <div key={post.id} className="col-12 col-lg-6">
                            <article className="card h-100 shadow-sm" aria-labelledby={`post-${post.id}`}>
                                <div className="card-body">
                                    <p className="text-muted mb-2">
                                        <time dateTime={post.date}>{post.dateLabel}</time>
                                    </p>
                                    <h2 id={`post-${post.id}`} className="h4">{post.title}</h2>
                                    <p className="fw-semibold">{post.summary}</p>
                                    {post.content.map((paragraph) => (
                                        <p key={paragraph}>{paragraph}</p>
                                    ))}
                                </div>
                            </article>
                        </div>
                    ))}
                </div>
            </div>
        </MainLayout>
    )
}
