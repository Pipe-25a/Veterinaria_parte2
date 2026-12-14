# Veterinaria San Marcos — Frontend

Aplicación web para la gestión de la Veterinaria San Marcos. Este repositorio contiene el **frontend**; la API vive en el repositorio del backend:

> **Backend:** [Veterinaria_Backend](https://github.com/Pipe-25a/Veterinaria_Backend)

## Equipo

**Nombre del equipo:** DataLogic

| Integrante | Correo institucional | GitHub |
| --- | --- | --- |
| Felipe Droguett | fel.droguett@duocuc.cl | Felipe-Droguett-Q, Ubuntu |
| Felipe Perez | fb.perez@duocuc.cl | Pipe-25a |
| Benjamin Venegas | ben.venegasc@duocuc.cl | Benja-patano |

## Caso

**La Veterinaria San Marcos** es una clínica en Rancagua que atiende principalmente perros y gatos. Hoy gestiona sus citas y fichas clínicas de forma manual en papel, lo que ha provocado pérdida de fichas, un 20% de inasistencias y la ausencia de un historial digital de vacunación.

La aplicación web resuelve esta problemática digitalizando:

- el agendamiento de citas,
- las fichas clínicas,
- el historial de vacunación,
- el inventario de medicamentos.

Además, permite a los dueños solicitar y consultar sus citas en línea, mientras la clínica mejora su eficiencia operativa y genera reportes sin depender de archivadores físicos.

## Tecnologías

React, Vite, React Bootstrap, Axios y Vitest.

## Estructura del proyecto

```text
src/
├── components/
│   ├── atoms/
│   ├── molecules/
│   ├── organisms/
│   └── templates/
├── context/
├── data/
├── hooks/
├── pages/
│   ├── admin/
│   ├── dueno/
│   └── vet/
├── services/
└── utils/
```

## Instalación y ejecución

**Requisitos:** Node.js y npm instalados.

> **Importante:** el [backend](https://github.com/Pipe-25a/Veterinaria_Backend) debe estar corriendo para que el frontend pueda cargar y guardar datos. Sigue las instrucciones de su README para levantarlo antes de continuar.

```bash
npm ci
cp .env.example .env
npm run dev
```

Vite muestra en la terminal la dirección local para abrir en el navegador.

### Variables de entorno

Usa `.env.example` como referencia para crear tu `.env`.

| Variable | Descripción | Valor por defecto |
| --- | --- | --- |
| `VITE_API_URL` | URL base de la API del backend | `http://localhost:8080/api/v1` |

Cambia `VITE_API_URL` solo si el backend no está disponible en esa dirección. Además, el origen del frontend (por ejemplo `http://localhost:5173`) debe estar permitido en `APP_CORS_ALLOWED_ORIGINS` del backend.

### Comprobaciones

```bash
npm run test:run
npm run lint
npm run build
```

## Enlaces

- **Backend:** [Veterinaria_Backend](https://github.com/Pipe-25a/Veterinaria_Backend)
- **Carpeta Drive:** [Abrir](https://drive.google.com/drive/folders/1bQMZCoULri2liXQnUvDPBbBA5K7PP70d?usp=drive_link)
- **Documento ERS:** [Abrir](https://docs.google.com/document/d/1jY-UkDmuShczW3CXWV9QWIMYjBf1RxH-/edit?usp=drive_link&ouid=116638462606022953048&rtpof=true&sd=true)


## Video de presentación

- **Video de presentación EFT:** https://drive.google.com/file/d/1-Qa5AY_QgnN5aUkpGSav1gNSWpuAp6yj/view?usp=sharing
