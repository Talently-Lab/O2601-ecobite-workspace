# 🌱 EcoBite — Backend API

EcoBite es una plataforma FoodTech orientada a reducir el desperdicio alimentario. Conecta a consumidores con restaurantes y comercios que ofrecen excedentes a precios reducidos, permitiendo reservar alimentos y retirarlos en el local mediante un código único.

Desarrollado como MVP colaborativo en **Talently Lab**, el proyecto permite medir su impacto ambiental a través de los kilogramos de comida rescatada.

## Demo online

- [Aplicación web — Vercel](https://o2601-ecobite.vercel.app/)
- [API REST — Catálogo de excedentes](https://o2601-ecobite-workspace.onrender.com/api/surpluses)
- [Health check — Render](https://o2601-ecobite-workspace.onrender.com/health)

## Stack tecnológico

| Área | Tecnologías |
| --- | --- |
| Backend | Node.js, JavaScript (ES Modules), Express 5 |
| Persistencia | PostgreSQL, Prisma ORM 7 |
| Seguridad y validación | JWT, bcryptjs, RBAC, Joi |
| Entorno local | Docker, Docker Compose |
| Pruebas de API | Postman |
| Infraestructura | Render, Supabase PostgreSQL, Supabase Storage |
| Control de versiones | Git, GitHub |

## Funcionalidades del backend

- **Autenticación y autorización:** registro, login, perfil de usuario y control de acceso por roles (CLIENTE y ADMIN).
- **Catálogo:** consulta pública de restaurantes y excedentes disponibles; alta administrativa de excedentes con imágenes, precios, stock y horarios de retiro.
- **Reservas:** gestión transaccional de stock, validación de disponibilidad y generación de códigos únicos de retiro.
- **Retiro y vencimientos:** confirmación administrativa del retiro y procesamiento automático de reservas vencidas cada 60 segundos, con restitución de stock cuando corresponde.
- **Dashboard:** indicadores de reservas, retiros confirmados y kilogramos de comida rescatada.
- **Calidad de API:** validación de datos, respuestas JSON estandarizadas, manejo global de errores, CORS configurable y registro de solicitudes con Morgan.

## Arquitectura

Arquitectura modular organizada por dominio, con separación de responsabilidades entre rutas, controladores, servicios y persistencia.

```mermaid
flowchart LR
    A[Frontend] -->|REST / JWT| B[Express API]
    B --> C[Controladores]
    C --> D[Servicios]
    D --> E[Prisma ORM]
    E --> F[(PostgreSQL)]
    G[Job de vencimientos] --> D
```

## Endpoints principales

Base URL: `/api`

| Método | Endpoint | Acceso |
| --- | --- | --- |
| POST | `/users/register` | Público |
| POST | `/users/login` | Público |
| GET | `/users/me` | Autenticado |
| GET | `/users` | ADMIN |
| GET | `/restaurants` | Público |
| GET | `/surpluses` | Público |
| POST | `/surpluses` | ADMIN |
| POST | `/orders` | CLIENTE |
| PATCH | `/orders/:id/pickup` | ADMIN |
| GET | `/dashboard/stats` | ADMIN |
| GET | `/dashboard/weekly` | ADMIN |
| GET | `/dashboard/reservations` | ADMIN |

Las rutas protegidas requieren el encabezado `Authorization: Bearer <token>`.

## Ejecución local

Requisitos: Node.js 22.12+ (rama 22), npm y Docker Compose.

Desde la raíz del repositorio:

```bash
cd backend
npm ci
```

Crear `.env` a partir de `.env.example` y configurar la conexión a PostgreSQL, la clave JWT y las credenciales del administrador inicial. No versionar credenciales reales.

```bash
docker compose up -d
npx prisma migrate deploy --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
node prisma/seed.js
npm run dev
```

API local: `http://localhost:3000`. Health checks: `/health` y `/health/db`.

## Pruebas y despliegue

Validación manual de endpoints con Postman y pruebas de integración con QA. La API se despliega en Render y utiliza PostgreSQL en Supabase. Las imágenes del catálogo se sirven mediante recursos estáticos y URLs públicas de Supabase Storage.

---

**Backend Developer — M. Daniela Rios Valencia**  
Proyecto colaborativo · Talently Lab · 2026
