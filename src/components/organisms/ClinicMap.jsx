export function ClinicMap({ address }) {
    const location = address?.trim()
    if (!location) return null

    const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(location)}&output=embed`

    return (
        <section className="card shadow-sm" aria-labelledby="clinic-map-title">
            <div className="card-body">
                <h2 id="clinic-map-title" className="h5">Cómo llegar</h2>
                <div className="ratio ratio-16x9">
                    <iframe
                        title={`Mapa de ubicación: ${location}`}
                        src={mapUrl}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                    />
                </div>
            </div>
        </section>
    )
}
