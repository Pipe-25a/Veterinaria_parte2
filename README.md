Nombre del Equipo: DataLogic

Integrantes y sus correos institucionales: 
Felipe Droguett     fel.droguett@duocuc.cl
Felipe Perez        fb.perez@duocuc.cl
Benjamin Venegas    ben.venegasc@duocuc.cl

Caso: La Veterinaria San Marcos

Descripción del caso: La Veterinaria San Marcos es una clínica en Rancagua que atiende principalmente perros y gatos, y que actualmente gestiona sus citas y fichas clínicas de forma manual en papel, lo que ha provocado pérdida de fichas, un 20% de inasistencias y la ausencia de un historial digital de vacunación. La aplicación web resuelve esta problemática digitalizando el agendamiento de citas, las fichas clínicas, el historial de vacunación y el inventario de medicamentos. Además, permite a los dueños solicitar y consultar sus citas en línea, mientras la clínica mejora su eficiencia operativa y genera reportes sin depender de archivadores físicos 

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

Tecnologías utilizadas: React, Vite, React Bootstrap, Axios, Vitest

## Instalación y ejecución

Requisitos: Node.js y npm instalados. El backend debe estar corriendo para que el frontend pueda cargar y guardar datos.
Crear un archivo .env para la dirrecion del backend , se utiliza el .env.example como referencia.
```bash
npm ci
cp .env.example .env
npm run dev
```

Vite muestra en la terminal la dirección local para abrir en el navegador. Configura `VITE_API_URL` en `.env` si el backend no está disponible en `http://localhost:8080/api/v1`.

### Comprobaciones

```bash
npm run test:run
npm run lint
npm run build
```

Repositorio del backend:

[Veterinaria_Backend](https://github.com/Pipe-25a/Veterinaria_Backend)

## Variables de entorno

`VITE_API_URL` define la URL base de la API. Si no se configura, el frontend usa `http://localhost:8080/api/v1`.

El backend debe estar corriendo para que el frontend pueda cargar y guardar datos.

Enlace Drive:

https://drive.google.com/drive/folders/1bQMZCoULri2liXQnUvDPBbBA5K7PP70d?usp=drive_link

## Video de presentación

## Documento ERS
https://docs.google.com/document/d/1jY-UkDmuShczW3CXWV9QWIMYjBf1RxH-/edit?usp=drive_link&ouid=116638462606022953048&rtpof=true&sd=true

Nombre de github:

Pipe-25a asignado a Felipe Perez
Felipe-Droguett-Q asignado a Felipe Droguett
Ubuntu asignado a Felipe Droguett
