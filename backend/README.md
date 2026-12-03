# EcoBite — Backend API

API REST de EcoBite, proyecto colaborativo de Talently Lab orientado al rescate de excedentes alimentarios. Los clientes reservan comida a precio reducido y la retiran en el local mediante un código, sin delivery. La métrica principal es la cantidad de kg de comida rescatada.

## Tecnologías

Node.js 22 (compatible con Prisma 7), Express 5, JavaScript (ES Modules), PostgreSQL 17, Docker Compose, Prisma ORM 7, Joi, bcryptjs, JWT, CORS, dotenv y Morgan.

## Instalación y ejecución

Requisitos: Node.js, npm y Docker Desktop.

```bash
git clone https://github.com/Talently-Lab/O2601-ecobite-workspace.git
cd O2601-ecobite-workspace/backend
npm install
```

Crear `.env` a partir de `.env.example` y configurar:

```env
PORT=3000
NODE_ENV=development
POSTGRES_PASSWORD=tu_password_local
DATABASE_URL="postgresql://ecobite:tu_password_local@localhost:5432/ecobite_db?schema=public"
JWT_SECRET=tu_clave_aleatoria_segura
JWT_EXPIRES_IN=1h
ADMIN_NAME="Administrador EcoBite"
ADMIN_EMAIL=admin@ecobite.com
ADMIN_PASSWORD=tu_password_segura
```

La contraseña de PostgreSQL debe coincidir en ambas variables. No subir `.env` a GitHub. Para generar una clave JWT segura:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Con Docker Desktop iniciado, ejecutar:

```bash
docker compose up -d
npx prisma migrate deploy
npx prisma generate
node prisma/seed.js
npm run dev
```

El seed crea el administrador inicial y datos de prueba. Ejecutarlo solo cuando sea necesario: puede actualizar el excedente de prueba existente. El registro público crea únicamente clientes.

**URL local:** `http://localhost:3000`. Para iniciar sin modo watch: `npm start`.

## Endpoints disponibles

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| GET | `/health` | Público | Estado de la API |
| GET | `/health/db` | Público | Conexión a PostgreSQL |
| GET | `/api/restaurants` | Público | Listar restaurantes |
| GET | `/api/surpluses` | Público | Listar excedentes |
| POST | `/api/users/register` | Público | Registrar cliente |
| POST | `/api/users/login` | Público | Iniciar sesión y obtener JWT |
| GET | `/api/users/me` | Autenticado | Consultar perfil |
| GET | `/api/users` | ADMIN | Listar clientes |
| POST | `/api/surpluses` | ADMIN | Crear excedente |
| POST | `/api/orders` | CLIENTE | Crear reserva |
| PATCH | `/api/orders/:id/pickup` | ADMIN | Confirmar retiro |
| GET | `/api/dashboard/stats` | ADMIN | Indicadores generales |
| GET | `/api/dashboard/weekly` | ADMIN | Kg rescatados por día de la semana actual |
| GET | `/api/dashboard/reservations` | ADMIN | Detalle de reservas por estado |

### Autenticación

Registro: enviar `name`, `email` y `password` (8 a 72 caracteres). Login: enviar `email` y `password`.

Para endpoints protegidos, utilizar el token obtenido en el login:

```http
Authorization: Bearer <token>
Content-Type: application/json
```

Roles: `CLIENTE` y `ADMIN`. El MVP contempla un único administrador inicial.

## Semana 5 — Excedentes y reservas

Los siguientes ejemplos utilizan IDs ilustrativos: reemplazarlos por UUID reales y ajustar la fecha y el horario de retiro.

### POST /api/surpluses — Crear excedente (ADMIN)

```json
{
  "restaurantId": "UUID_DEL_RESTAURANTE",
  "name": "Pack de medialunas",
  "foodType": "Panadería",
  "quantityAvailable": 10,
  "weightKg": 0.5,
  "originalPrice": 5000,
  "discountPercentage": 20,
  "date": "2026-11-27",
  "pickupFrom": "09:00",
  "pickupUntil": "22:00",
  "imageUrls": []
}
```

- Descuentos permitidos: 10%, 20% o 30%. El backend calcula `rescuePrice`; no se envía en el body.
- Restaurante existente y activo, cantidad entera positiva, peso y precio positivos, fecha no pasada y horario inicial anterior al final.
- `foodType` e `imageUrls` son opcionales. Horarios locales de Argentina, formato `HH:mm`.
- Respuesta `201 Created`: excedente creado con su ID y precio calculado (en este ejemplo, $4.000).

### POST /api/orders — Crear reserva (CLIENTE)

```json
{
  "surplusId": "UUID_DEL_EXCEDENTE",
  "quantity": 2
}
```

- Una reserva corresponde a un único excedente y puede incluir varias unidades.
- El cliente se identifica mediante JWT. El precio y peso unitarios se obtienen de la base de datos.
- Se valida la existencia del excedente, restaurante activo, vencimiento y stock suficiente.
- Se descuenta stock y se crea la reserva dentro de una transacción con actualización condicional para evitar sobreventas.
- Respuesta `201 Created`: incluye `id` (reserva), `totalAmount`, `kgRescued`, `pickupCode` (único, 6 caracteres), `status: RESERVADA` y `quantityAvailable` actualizado.

### PATCH /api/orders/:id/pickup — Confirmar retiro (ADMIN)

Usar el ID de la reserva, no el del excedente.

```json
{
  "pickupCode": "ABC234"
}
```

- La reserva debe estar en estado `RESERVADA`, el código debe coincidir y el retiro debe realizarse dentro del horario establecido.
- Respuesta `200 OK`: cambia el estado a `RETIRADA`, registra `pickedUpAt` y devuelve los kg rescatados.
- No vuelve a descontar stock ni permite confirmar dos veces el mismo retiro.

### Cálculos de negocio

- `rescuePrice = originalPrice × (1 - discountPercentage / 100)` (redondeado a 2 decimales).
- `totalAmount = quantity × unitPrice`.
- `kgRescued = quantity × unitWeightKg`. En una reserva pendiente representa comida reservada; para el impacto ambiental solo se contabilizan reservas `RETIRADA`.

## Semana 6 — Dashboard y analítica

Los tres endpoints son de solo lectura y requieren JWT válido de un usuario `ADMIN`. No requieren body. Se utilizan consultas de agregación de PostgreSQL mediante `prisma.$queryRaw`.

### GET /api/dashboard/stats — Indicadores generales

Respuesta `200 OK` de ejemplo con el seed demo y una base inicialmente sin reservas:

```json
{
  "success": true,
  "message": "Estadísticas obtenidas correctamente",
  "data": {
    "totalReservations": 100,
    "totalPickedUp": 60,
    "totalRevenue": 452900,
    "totalKgRescued": 78.75,
    "totalCo2Saved": 196.875,
    "pickupRate": 60
  }
}
```

| Campo | Regla de cálculo |
|---|---|
| `totalReservations` | Cantidad de reservas de todos los estados |
| `totalPickedUp` | Cantidad de reservas `RETIRADA` |
| `totalRevenue` | Suma de `totalAmount` de las reservas `RETIRADA` (ARS; checkout simulado) |
| `totalKgRescued` | Suma de `quantity × unitWeightKg` de las reservas `RETIRADA` |
| `totalCo2Saved` | Kg rescatados × 2,5 (kg de CO₂e estimados) |
| `pickupRate` | Reservas retiradas / total de reservas × 100 |

Todos los campos son números. Si no existen reservas, los indicadores devuelven 0. La tasa de retiro incluye todos los estados en el denominador, incluso reservas pendientes y canceladas. El factor 2,5 de CO₂e es provisional y está pendiente de fundamentación por Data.

### GET /api/dashboard/weekly — Gráfico semanal

Devuelve los siete días de la semana actual, de lunes a domingo, en la zona horaria `America/Argentina/Buenos_Aires`. Se agrupa por `pickedUpAt` (fecha efectiva de retiro), únicamente para reservas `RETIRADA`. Los días sin retiros devuelven 0. No admite filtros de fecha por ahora.

Respuesta `200 OK` de ejemplo (semana del 30/11/2026 al 06/12/2026):

```json
{
  "success": true,
  "message": "Estadísticas semanales obtenidas correctamente",
  "data": [
    { "date": "2026-11-30", "totalKgRescued": 5.25 },
    { "date": "2026-12-01", "totalKgRescued": 3.5 },
    { "date": "2026-12-02", "totalKgRescued": 0 },
    { "date": "2026-12-03", "totalKgRescued": 0 },
    { "date": "2026-12-04", "totalKgRescued": 0 },
    { "date": "2026-12-05", "totalKgRescued": 0 },
    { "date": "2026-12-06", "totalKgRescued": 0 }
  ]
}
```

### GET /api/dashboard/reservations — Detalle de reservas

Query param opcional: `status`. Valores permitidos: `RETIRADA` (por defecto), `RESERVADA`, `CANCELADA`, `NO_RETIRADA`.

Ejemplos:

```http
GET /api/dashboard/reservations
GET /api/dashboard/reservations?status=RESERVADA
GET /api/dashboard/reservations?status=CANCELADA
GET /api/dashboard/reservations?status=NO_RETIRADA
```

Respuesta `200 OK` de ejemplo:

```json
{
  "success": true,
  "message": "Reservas obtenidas correctamente",
  "data": [
    {
      "id": "f4f05c4c-e474-4a61-8382-0bed6943e3f2",
      "date": "2026-12-01",
      "foodName": "Pack de medialunas",
      "weightKg": 0.5,
      "status": "RETIRADA"
    }
  ]
}
```

- `date` corresponde a la creación de la reserva (`createdAt`), en horario argentino, con formato `YYYY-MM-DD`.
- `foodName` corresponde al nombre del excedente; `weightKg` es el peso total de las unidades reservadas, no necesariamente rescatadas.
- Máximo de 100 registros, ordenados por fecha de creación descendente, sin paginación. Si no hay coincidencias, devuelve `data: []`.
- Estado inválido: `400 Bad Request`, con mensaje `Estado de reserva inválido`.
- Sin token o con token inválido: `401 Unauthorized`. Token CLIENTE válido: `403 Forbidden`.

## Seed de demostración — Desarrollo y pruebas

El seed original `prisma/seed.js` se conserva. El nuevo `prisma/seed.demo.js` agrega datos para Frontend, Data y QA sin borrar los datos existentes.

Con PostgreSQL local iniciado, migraciones aplicadas y Prisma Client generado, ejecutar desde `backend`:

```bash
node prisma/seed.demo.js
```

Solo ejecutar con `NODE_ENV=development` y `DATABASE_URL` apuntando a PostgreSQL local (`localhost` o `127.0.0.1`). No utilizar en producción ni en bases compartidas. El script usa una transacción y detecta si los datos demo ya se cargaron.

| Datos nuevos | Cantidad |
|---|---:|
| Clientes | 10 |
| Restaurantes | 5 |
| Excedentes | 20 |
| Reservas | 100 |

Distribución de reservas: 60 `RETIRADA`, 20 `RESERVADA`, 10 `CANCELADA` y 10 `NO_RETIRADA`.

Cliente de prueba local: `demo.cliente1@ecobite.test` (hasta `demo.cliente10@ecobite.test`), contraseña `Cliente12345`. El administrador utiliza las credenciales de su `.env` y se crea mediante el seed original.

Los resultados de `/dashboard/stats` del ejemplo fueron verificados con Postman y DBeaver sobre una base inicialmente sin reservas. Los datos semanales dependen de la fecha de ejecución del seed. Si ya existen otras reservas, los totales pueden variar.

Para comprobar la distribución en DBeaver:

```sql
SELECT status, COUNT(*) AS total
FROM reservations
GROUP BY status
ORDER BY status;
```

Los estados `CANCELADA` y `NO_RETIRADA` se cargan como datos simulados: sus transiciones, la devolución de stock por cancelación y la actualización automática por vencimiento aún no están implementadas. No se registran eventos de carritos abandonados.

## Respuestas HTTP

Formato habitual: `{ "success": true, "message": "...", "data": {} }`. Los errores incluyen `success: false`, `message` y, en validaciones Joi, `errors`.

| Código | Significado |
|---|---|
| 200 / 201 | Operación exitosa / recurso creado |
| 400 | Datos inválidos o regla de negocio incumplida |
| 401 | Token ausente, inválido o expirado |
| 403 | Rol sin permisos |
| 404 | Recurso inexistente |
| 409 | Conflicto: stock insuficiente, estado incompatible o duplicado |
| 500 | Error interno |

## Arquitectura y base de datos

```text
backend/
├── prisma/           # Schema, migraciones, seed.js y seed.demo.js
├── src/
│   ├── config/       # Prisma
│   ├── controllers/  # Health
│   ├── middlewares/  # JWT, roles y Joi
│   ├── modules/      # users, restaurants, surpluses, orders, dashboard
│   ├── routes/       # Health
│   ├── utils/        # ResponseHelper
│   ├── api.routes.js
│   └── app.js
├── index.js
└── docker-compose.yml
```

Modelos Prisma: `User`, `Restaurant`, `Surplus` y `Reservation`. Cada usuario puede tener varias reservas; cada restaurante, varios excedentes; cada excedente, varias reservas. El módulo Orders utiliza `Reservation`, sin agregar una tabla de pedidos.

## Estado del desarrollo

- Semanas 2–3: configuración, base de datos, catálogo y registro.
- Semana 4: autenticación JWT, roles y perfil de usuario.
- Semana 5: creación de excedentes, descuentos, reservas, control de stock y confirmación de retiro. Pruebas funcionales en Postman y DBeaver.

- Semana 6: módulo Dashboard, tres endpoints de analítica protegidos, seed demo y validación funcional con Postman y consultas SQL en DBeaver. Sin cambios en el DER ni nuevas migraciones.

## Responsable

**M. Daniela Rios Valencia** — Backend Developer (Node.js).  
Proyecto colaborativo impulsado por **Talently Lab**.
