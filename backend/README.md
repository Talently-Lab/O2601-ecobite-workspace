# EcoBite — Backend API

API REST de EcoBite, proyecto colaborativo de Talently Lab orientado al rescate de excedentes alimentarios. Los clientes reservan comida a precio reducido y la retiran en el local mediante un código, sin delivery. La métrica principal es la cantidad de kg de comida rescatada.

## Funcionalidades principales

- Catálogo de excedentes alimentarios a precio reducido, con imágenes y horarios de retiro.
- Registro de clientes, autenticación JWT y autorización por roles.
- Administración de excedentes y validaciones de conservación, vencimiento, precios y stock.
- Reservas con código único de retiro y control transaccional de stock.
- Vencimiento configurable de reservas y procesamiento automático de reservas no retiradas.
- Dashboard de impacto con indicadores históricos, estadísticas semanales y listado de reservas.

## Tecnologías

| Componente | Tecnología |
|---|---|
| Runtime y lenguaje | Node.js 22.12+ (rama 22), JavaScript (ES Modules) |
| API REST | Express 5 |
| Persistencia | PostgreSQL 17, Prisma ORM 7, adaptador `@prisma/adapter-pg` |
| Entorno local | Docker y Docker Compose |
| Autenticación | JSON Web Token (JWT), bcryptjs |
| Validaciones | Joi |
| Configuración y middleware | dotenv, CORS, Morgan |
| Pruebas manuales | Postman y DBeaver |

## Instalación y ejecución

### 1. Requisitos previos

- Node.js 22.12 o superior dentro de la rama 22, con npm.
- Git y Docker Desktop con Docker Compose.
- Postman y DBeaver (opcionales, para pruebas).

### 2. Descargar el repositorio

Clonar mediante Git:

```bash
git clone https://github.com/Talently-Lab/O2601-ecobite-workspace.git
cd O2601-ecobite-workspace/backend
npm install
```

Alternativamente, descargar el ZIP desde [el repositorio de GitHub](https://github.com/Talently-Lab/O2601-ecobite-workspace) mediante **Code → Download ZIP**, descomprimirlo, abrir la carpeta `backend` en la terminal y ejecutar `npm install`. Utilizar una versión del repositorio que incluya las funcionalidades descritas en este documento.

### 3. Configurar las variables de entorno

Crear `.env` a partir de `.env.example`:

```powershell
# Windows (PowerShell)
Copy-Item .env.example .env
```

```bash
# Linux / macOS
cp .env.example .env
```

Configurar los siguientes valores de ejemplo:

```env
PORT=3000
NODE_ENV=development

POSTGRES_PASSWORD=tu_password_local
DATABASE_URL="postgresql://ecobite:tu_password_local@localhost:5432/ecobite_db?schema=public"

JWT_SECRET=tu_clave_aleatoria_segura
JWT_EXPIRES_IN=1h

ADMIN_NAME="Administrador EcoBite"
ADMIN_EMAIL=admin@ecobite.com
ADMIN_PASSWORD=tu_password_segura_de_al_menos_10_caracteres

RESERVATION_EXPIRATION_HOURS=3
BASE_URL=http://localhost:3000
```

La contraseña de PostgreSQL debe coincidir en ambas variables. No subir `.env` a GitHub. Para generar una clave JWT segura:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

### 4. Iniciar PostgreSQL y preparar la base de datos

Con Docker Desktop iniciado, ejecutar desde `backend`:

```bash
docker compose up -d
npx prisma migrate deploy
npx prisma generate
```

### 5. Cargar datos iniciales

```bash
node prisma/seed.js
# Opcional: catálogo ampliado e historial para el dashboard
node prisma/seed.demo.js
```

El seed básico crea el administrador inicial, un restaurante y un excedente con imagen y fecha de retiro para el día siguiente. Si el excedente ya existe, no renueva automáticamente su stock ni sus fechas. El registro público crea únicamente clientes.

Para cargar también los datos de demostración, ejecutar `node prisma/seed.demo.js` después del seed básico y antes de iniciar la API. Ver la sección de seeds para las credenciales y restricciones.

### 6. Iniciar la API

```bash
npm run dev
```

**URL local:** `http://localhost:3000`. Para iniciar sin modo watch: `npm start`.

Comprobar la disponibilidad de la API mediante `GET http://localhost:3000/health` y la conexión a la base de datos mediante `GET http://localhost:3000/health/db`.

## Endpoints disponibles

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| GET | `/health` | Público | Estado de la API |
| GET | `/health/db` | Público | Conexión a PostgreSQL |
| GET | `/api/restaurants` | Público | Listar restaurantes |
| GET | `/api/surpluses` | Público | Listar excedentes vigentes y con stock |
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

Los endpoints protegidos requieren el encabezado `Authorization: Bearer <token>`. Los roles disponibles son `CLIENTE` y `ADMIN`.

## Dashboard de impacto

El panel presenta reservas totales, retiros confirmados, ingresos históricos, kg de comida rescatada, CO₂e evitado estimado y tasa de retiro. Incluye un gráfico semanal de lunes a domingo y un listado filtrable por estado.

Los indicadores de ingresos e impacto consideran únicamente las reservas `RETIRADA`. La tasa de retiro considera todas las reservas en su denominador. El factor de CO₂e (2,5 kg por kg rescatado) es provisional.

## Gestión de vencimientos — excedentes y reservas

El establecimiento informa el vencimiento del alimento según sus condiciones reales de conservación. La clasificación `storageType` no determina automáticamente su vida útil. Los vencimientos utilizados por los seeds son ficticios y no constituyen recomendaciones de seguridad alimentaria.

### Catálogo público

`GET /api/surpluses` devuelve únicamente excedentes de restaurantes activos, con stock positivo, alimentos vigentes y horario de retiro aún no finalizado. Se permiten reservas anticipadas. Los registros vencidos se conservan en la base de datos para consultas históricas.

### Vencimiento de reservas

El plazo máximo se configura con `RESERVATION_EXPIRATION_HOURS=3`. El inicio efectivo es el mayor entre la fecha de creación de la reserva y el inicio del horario de retiro. El vencimiento es el menor entre:

- Inicio efectivo + plazo máximo configurado.
- Fin del horario de retiro (`pickupUntil`).
- Vencimiento del alimento (`Surplus.expiresAt`).

Ejemplo: reserva a las 11:33, retiro de 17:00 a 22:00, alimento vigente hasta las 23:00. La reserva vence a las 20:00 de Argentina (23:00 UTC). El campo `Reservation.expiresAt` se calcula y guarda desde Backend; modificar la configuración no cambia reservas ya creadas.

El endpoint de creación vuelve a validar la disponibilidad. El endpoint de retiro rechaza una reserva vencida (`409 Conflict`), incluso si el job todavía no actualizó su estado.

### Job automático

`src/jobs/reservationExpiration.job.js` ejecuta `expireReservations()` al iniciar el servidor y cada 60 segundos mediante `setInterval`.

- Busca reservas `RESERVADA` cuyo `expiresAt` ya se alcanzó y las cambia a `NO_RETIRADA`.
- Devuelve las unidades al stock únicamente si el restaurante está activo, el alimento continúa vigente y el horario de retiro no finalizó.
- El cambio de estado y la devolución de stock se ejecutan en una transacción con actualización condicional para evitar reprocesar la misma reserva.
- No modifica reservas `RETIRADA`, `CANCELADA` ni `NO_RETIRADA`.
- Si el servidor está apagado, el procesamiento se retoma al iniciar. La ejecución periódica depende de que el proceso Node.js permanezca activo.

### Imágenes estáticas

Las imágenes se almacenan en `backend/public/images/surpluses/` y Express las publica bajo `/images`. Los seeds guardan URLs absolutas utilizando `BASE_URL`.

Ejemplo: `http://localhost:3000/images/surpluses/medialunas.jpg`.

## Seeds — Desarrollo y pruebas

Con PostgreSQL local iniciado, migraciones aplicadas y Prisma Client generado, ejecutar desde `backend`:

```bash
node prisma/seed.js
node prisma/seed.demo.js
npm run dev
```

| Datos | Seed básico | Seed demo | Total inicial |
|---|---:|---:|---:|
| Administradores | 1 | 0 | 1 |
| Clientes | 0 | 10 | 10 |
| Restaurantes | 1 | 5 | 6 |
| Excedentes | 1 | 20 | 21 |
| Reservas | 0 | 100 | 100 |

El seed demo utiliza una transacción y detecta si los datos ya fueron cargados. No borra registros existentes. Solo ejecutar con `NODE_ENV=development` y `DATABASE_URL` apuntando a PostgreSQL local (`localhost` o `127.0.0.1`). No utilizar en producción ni en bases compartidas.

Distribución inicial: 60 `RETIRADA`, 20 `RESERVADA`, 10 `CANCELADA` y 10 `NO_RETIRADA`. Los excedentes históricos permanecen en la base de datos; el catálogo solo muestra los vigentes. Las reservas pendientes se generan con vencimientos futuros, pero el job las procesará cuando corresponda. Los seeds no renuevan automáticamente los datos al volver a ejecutarse.

### Credenciales locales de prueba

| Rol | Email | Contraseña |
|---|---|---|
| ADMIN | Valor de `ADMIN_EMAIL` | Valor de `ADMIN_PASSWORD` |
| CLIENTE | `sofia.martinez@ecobite.com` | `Cliente12345` |
| CLIENTE | `martin.fernandez@ecobite.com` | `Cliente12345` |
| CLIENTE | `valentina.gomez@ecobite.com` | `Cliente12345` |

Los diez clientes ficticios utilizan la misma contraseña de prueba. No usar estas credenciales en producción ni enviar correos a estas direcciones. Los emails se generan con dominio `.com` para ser compatibles con la validación Joi.

## Arquitectura y base de datos

```text
backend/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   ├── seed.js
│   └── seed.demo.js
├── public/
│   └── images/
│       └── surpluses/  # Imágenes estáticas
├── src/
│   ├── config/       # Prisma
│   ├── jobs/
│   │   └── reservationExpiration.job.js
│   ├── controllers/  # Health
│   ├── middlewares/  # JWT, roles y Joi
│   ├── modules/
│   │   ├── users/
│   │   ├── restaurants/
│   │   ├── surpluses/
│   │   ├── orders/
│   │   └── dashboard/
│   ├── routes/       # Health
│   ├── utils/        # ResponseHelper
│   ├── api.routes.js
│   └── app.js
├── index.js
├── docker-compose.yml
├── package.json
├── .env.example
└── README.md
```

Modelos Prisma: `User`, `Restaurant`, `Surplus` y `Reservation`. Cada usuario puede tener varias reservas; cada restaurante, varios excedentes; cada excedente, varias reservas. El módulo Orders utiliza `Reservation`, sin agregar una tabla de pedidos.

### Diagrama Entidad-Relación (DER)

El modelo incluye cuatro entidades y sus relaciones, con `Surplus.storageType`, `Surplus.preparedAt` (opcional), `Surplus.expiresAt` y `Reservation.expiresAt`, además del índice compuesto de estado y vencimiento de reservas.

![DER EcoBite](../docs/DER-EcoBite.png)

## Alcance y consideraciones operativas

- El flujo principal comprende catálogo, registro e inicio de sesión, reserva, retiro mediante código y dashboard de impacto.
- El alta de excedentes está disponible mediante API para el administrador. La carga inicial de restaurantes y excedentes se realiza mediante los seeds; los formularios web de administración no forman parte del MVP.
- Las cancelaciones se representan en los datos de prueba; no se expone un endpoint de cancelación en esta versión. No se incluye delivery ni seguimiento de carritos abandonados.
- La ejecución del job depende de que el servidor permanezca activo. Las pruebas de concurrencia y la integración completa con Frontend requieren validación adicional.
- Las instrucciones de este documento corresponden a la ejecución local. No se presupone una API desplegada en la nube.

## Responsable

**M. Daniela Rios Valencia** — Backend Developer (Node.js).  
Proyecto colaborativo impulsado por **Talently Lab**.
