import { useState } from 'react'

// Template: estructura de un panel por rol = barra lateral + zona principal.
// No sabe qué links ni qué páginas hay: recibe la barra lateral por "sidebar"
// y el contenido por "children". Sirve igual para dueño, veterinario y admin.
export function DashboardTemplate(props) {
  const { sidebar, children } = props
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="container-fluid p-0">
      <div className="d-md-none bg-dark p-2">
        <button
          type="button"
          className="btn btn-outline-light"
          aria-expanded={sidebarOpen}
          aria-controls="dashboard-sidebar"
          onClick={() => setSidebarOpen((open) => !open)}
        >
          {sidebarOpen ? 'Cerrar menú' : 'Abrir menú'}
        </button>
      </div>
      <div className="row g-0">
        <aside className="col-12 col-md-3 col-lg-2">
          <div
            id="dashboard-sidebar"
            className={`collapse d-md-block ${sidebarOpen ? 'show' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            {sidebar}
          </div>
        </aside>

        {/* El main tiene el fondo gris claro de la app */}
        <main className="col-md-9 col-lg-10 p-4 p-md-5 app-bg">
          {children}
        </main>
      </div>
    </div>
  )
}