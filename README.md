<p align="center">
  <img src="./ecobite-frontend/src/assets/EcoBite-isologotipoL.svg" alt="EcoBite" width="220">
</p>

# EcoBite — Plataforma de rescate de alimentos

EcoBite es una plataforma web FoodTech orientada a reducir el desperdicio alimentario, conectando a restaurantes y comercios gastronómicos con personas interesadas en rescatar alimentos a precios reducidos.

Los usuarios pueden descubrir excedentes disponibles, reservar porciones o packs de comida y retirarlos directamente en el establecimiento mediante un código de reserva, sin servicio de delivery.

El proyecto fue desarrollado en el marco de **Talently Lab**, a través de una simulación profesional de ocho semanas que integró desarrollo de software, diseño, análisis de datos, marketing, gestión de producto y control de calidad.

## Demo

- **[Explorar EcoBite](https://o2601-ecobite.vercel.app/)** — Aplicación web.
- [API REST](https://o2601-ecobite-workspace.onrender.com/api/surpluses) — Catálogo público de excedentes.
- [Estado del servidor](https://o2601-ecobite-workspace.onrender.com/health) — Health check.

El entorno de demostración utiliza datos ficticios. La primera solicitud puede demorar debido al alojamiento gratuito del backend.

## Funcionalidades del MVP

### Experiencia del usuario

- Registro e inicio de sesión.
- Consulta de restaurantes y excedentes alimentarios con imágenes, precios, descuentos y horarios de retiro.
- Carrito y flujo de reserva con checkout simulado.
- Generación de un código de reserva para el retiro en el establecimiento.
- Interfaz web adaptable a distintos dispositivos.

### Administración y lógica de negocio

- Autenticación mediante JWT y autorización por roles.
- Creación de excedentes desde el panel administrativo.
- Control de disponibilidad, stock y vencimientos.
- Gestión de reservas y procesamiento automático de reservas vencidas.
- Confirmación de retiros mediante la API.
- Dashboard administrativo con indicadores de impacto y listado de reservas.

## Impacto ambiental

La principal métrica de EcoBite es la cantidad de **kilogramos de comida rescatada**. El dashboard integra indicadores que permiten analizar la actividad de la plataforma:

- Kilogramos de alimentos rescatados.
- Emisiones de CO₂ equivalente evitadas (estimación).
- Reservas y tasa de retiro.
- Ingresos y evolución semanal de los alimentos rescatados.

Los indicadores de impacto e ingresos se calculan sobre las reservas con retiro confirmado.

## Stack tecnológico

| Área | Tecnologías |
| --- | --- |
| Frontend | React, Vite, React Router, Zustand, Axios, CSS |
| Backend | Node.js, Express, JavaScript |
| Base de datos | PostgreSQL, Prisma ORM |
| Autenticación y validaciones | JWT, bcryptjs, Joi |
| Desarrollo local | Docker, Docker Compose |
| Despliegue | Vercel, Render, Supabase |
| QA y pruebas de API | Postman, DBeaver, testing manual |
| Control de versiones | Git, GitHub |
| Gestión del proyecto | Trello |

## Arquitectura

La aplicación utiliza una arquitectura cliente-servidor. El frontend consume una API REST desarrollada con Express, mientras que Prisma gestiona la persistencia en PostgreSQL.

```text
Frontend                 Backend                  Base de datos
React + Vite   ──HTTPS──► Node.js + Express ──Prisma──► PostgreSQL
Vercel                   Render                   Supabase
```

## Estructura del repositorio

```text
O2601-ecobite-workspace/
├── ecobite-frontend/      # Aplicación web
├── backend/               # API REST, lógica de negocio y persistencia
├── docs/                  # Documentación y modelo de datos
│   ├── api/
│   ├── pm/
│   └── qa/
├── product_y_growth/      # Producto y crecimiento
│   ├── data/
│   ├── design/
│   └── marketing/
└── README.md
```

## Ejecución local

Requisitos: Git, Node.js 22 (22.12 o superior), npm y Docker con Docker Compose.

```bash
git clone https://github.com/Talently-Lab/O2601-ecobite-workspace.git
cd O2601-ecobite-workspace
```

Para configurar la base de datos, las variables de entorno e iniciar los servicios, consultar la documentación de cada módulo:

| Módulo | Documentación | URL local |
| --- | --- | --- |
| Backend | [Instalación y documentación de la API](./backend/README.md) | http://localhost:3000 |
| Frontend | [Instalación y documentación de la aplicación](./ecobite-frontend/README.md) | http://localhost:5173 |
| Base de datos | [Diagrama entidad-relación](./docs/DER-EcoBite.png) | — |

## Equipo

| Integrante | Rol |
| --- | --- |
| Kaiane Jesabel Díaz Velázquez | Project Manager |
| Mireya Daniela Rios Valencia | Backend Developer — Node.js |
| Claudio Caicedo | Frontend Developer — React |
| Alberto Hueraman Mena | Diseñador UX/UI |
| Lucia | Diseñadora Gráfica |
| Juan Andres Burgos | Data Analyst |
| Pilar | Marketing |
| Marina García | QA Tester Manual |

## Acerca del proyecto

EcoBite refleja el trabajo colaborativo de un equipo multidisciplinario que llevó una idea de producto desde su definición hasta el desarrollo, las pruebas y el despliegue de un MVP web con una propuesta de valor ambiental.

**Proyecto desarrollado para Talently Lab — 2026.**
