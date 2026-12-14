# EcoBite — Frontend

Aplicación web del proyecto **EcoBite**, desarrollada con React 19 y Vite, en el marco del proyecto colaborativo de Talently Lab.

## Descripción

EcoBite es una plataforma web orientada al rescate de excedentes alimentarios.

Permite a los usuarios explorar restaurantes asociados, descubrir productos a precios reducidos, gestionar reservas y consultar información clave sobre el impacto ambiental del rescate de comida.

**Modalidad:** Rescate de excedentes en local.  
**Métrica principal:** Kilogramos de comida rescatada.

## Tecnologías

- React 19
- Vite 8
- React Router 7
- Zustand (gestión de estado global y persistencia de sesión)
- Axios (cliente HTTP)
- CSS nativo (Variables CSS y diseño responsive con BEM)
- FontAwesome (vía CDN)
- Google Fonts (Plus Jakarta Sans)

## Estructura del Frontend

```
ecobite-frontend/
├── public/
├── src/
│   ├── assets/                 # Imágenes, isotipos y fondos SVG
│   ├── components/
│   │   ├── auth/               # Protección de rutas por rol (AdminRoute)
│   │   ├── layout/             # MainLayout, AdminLayout, Header, AdminNavbar, Footer, CartDrawer y LoadingOverlay
│   │   ├── sections/           # Secciones compuestas de vistas (Hero, AdminDashboard)
│   │   └── ui/                 # Componentes reutilizables (Cards, Badges, Logos)
│   ├── constants/              # Textos y constantes de marketing
│   ├── pages/                  # Vistas principales de navegación
│   ├── services/               # Clientes de API y peticiones HTTP (Axios)
│   ├── stores/                 # Estados globales con Zustand (auth, carrito, UI)
│   ├── styles/                 # Estilos globales y variables de diseño
│   ├── utils/                  # Utilidades (formateo de fechas en español)
│   ├── App.jsx                 # Rutas y configuración de vistas
│   ├── index.css
│   └── main.jsx
├── index.html
├── vite.config.js
├── .env.example
├── .env
└── package.json
```

## Instalación y ejecución local

Sigue estos pasos para levantar el entorno de desarrollo en tu máquina:

### Requisitos previos

- **Node.js** (versión 20 o superior recomendada)
- **npm** (incluido con Node.js)
- Tener el **Backend** en ejecución (por defecto en `http://localhost:3000`) para que las funciones de autenticación y datos operen con normalidad.

---

### Paso a paso:

#### 1. Clonar el repositorio
```bash
git clone https://github.com/Talently-Lab/O2601-ecobite-workspace.git
```

#### 2. Entrar a la carpeta del Frontend
```bash
cd O2601-ecobite-workspace/ecobite-frontend
```

#### 3. Instalar las dependencias
```bash
npm install
```

#### 4. Configurar las variables de entorno (`.env`)
Crea tu archivo `.env` en la raíz de `ecobite-frontend/` (puedes copiar el archivo de ejemplo):

```bash
# En Windows PowerShell:
Copy-Item .env.example .env

# En bash / macOS / Linux:
cp .env.example .env
```

Asegúrate de que contenga la URL hacia la API local de tu backend:
```env
VITE_API_URL=http://localhost:3000/api
```

#### 5. Iniciar la aplicación en modo desarrollo
```bash
npm run dev
```

La aplicación quedará disponible en tu navegador en:
👉 `http://localhost:5173`

---

## Scripts disponibles

- `npm run dev`: Inicia el servidor de desarrollo local con recarga rápida (HMR).
- `npm run build`: Genera la compilación optimizada para producción en la carpeta `dist/`.
- `npm run preview`: Previsualiza localmente el build de producción.
- `npm run lint`: Ejecuta el análisis de código con ESLint.

---

## Funcionalidades recientes

- **Autenticación y roles (`authStore.js`, `AdminRoute.jsx`, `Navbar.jsx`)**:
  - Manejo de sesión con `user`, `token`, `role` e `isAuthenticated` en Zustand (`localStorage`).
  - `logout()` limpia la sesión, vacía el carrito (`cartStore`) y elimina `"auth-storage"` y `"cart-storage"` de `localStorage`.
  - El `Navbar` alterna dinámicamente entre **Login** y **Logout** según la sesión, y muestra `"ADMIN"` en lugar de la ubicación cuando el rol es `admin`.
  - La ruta `/admin/dashboard` está protegida por `AdminRoute` (muestra error **403** si el usuario no tiene rol `admin`).
- **Loading Overlay global (`LoadingOverlay.jsx`, `uiStore.js`, `api.js`)**:
  - Overlay de pantalla completa con `Spinner` centrado, transición fade-in y contenido no seleccionable, conectado automáticamente a los interceptores de Axios.
- **Panel de Administración (`AdminLayout.jsx`, `AdminNavbar.jsx`, `AdminDashboard/`)**:
  - Drawer lateral fijo (`AdminNavbar`) colapsable para navegar por las secciones de administración.
  - `StatCardContainer`: tarjetas de métricas generales formateadas mediante `statCardConfig.js`.
  - `ChartContainer` / `Chart`: gráfico de barras semanal con escala entera dinámica y fechas en español (`dateFormatter.js`).
  - `ReservationsTableContainer` / `ReservationsTable`: tabla con filas alternadas, badges de estado y filtro por estado en frontend.

## Endpoints consumidos

- **Autenticación (`authService.js`)**
  - `POST /api/users/register` — Registro de nuevos usuarios.
  - `POST /api/users/login` — Inicio de sesión y obtención de usuario, token y rol.
- **Productos (`surplusService.js`)**
  - `GET /api/surpluses` — Listado de excedentes disponibles.
- **Dashboard Admin (`dashboardService.js`)**
  - `GET /api/dashboard/stats` — Métricas generales del dashboard.
  - `GET /api/dashboard/weekly` — Datos semanales de kg rescatados para el gráfico.
  - `GET /api/dashboard/reservations` — Listado de reservas para la tabla.


## Mapa de Endpoints (Backend ↔ Frontend)

| Método y Endpoint (Backend) | Función y Servicio (Frontend) | Elemento / Componente que lo usa | Página (`src/pages/`) donde se renderiza |
| :--- | :--- | :--- | :--- |
| `POST /api/users/register` | `registerUser()` (`authService.js`) | Formulario de registro | `Register.jsx` (`/registro`) |
| `POST /api/users/login` | `loginUser()` (`authService.js`) | Formulario de inicio de sesión | `Login.jsx` (`/login`) |
| `GET /api/users/me` | *(Sin uso actual en frontend)* | — | — |
| `GET /api/users` | *(Sin uso actual en frontend)* | — | — |
| `GET /api/restaurants` | `getRestaurants()` (`restaurantService.js`) | `RestaurantCardContainer` / Selector de restaurantes | `Home.jsx` (`/`), `CreateSurpluses.jsx` (`/admin/inventario`) |
| `GET /api/surpluses` | `getProductos()` (`surplusService.js`) | `ProductCardContainer` | `Home.jsx` (`/`), `Products.jsx` (`/productos`) |
| `POST /api/surpluses` | `createSurplus()` (`surplusService.js`) | Formulario de creación de excedentes | `CreateSurpluses.jsx` (`/admin/inventario`) |
| `POST /api/orders` | `createOrders()` (`orderService.js`) | Botón de confirmar reserva / `CheckoutCardContainer` | `Checkout.jsx` (`/pago`) |
| `PATCH /api/orders/:id/pickup` | *(Sin uso actual en frontend)* | — | — |
| `GET /api/dashboard/stats` | `getStats()` (`dashboardService.js`) | `StatCardContainer` | `Dashboard.jsx` (`/admin/dashboard`) |
| `GET /api/dashboard/weekly` | `getWeekly()` (`dashboardService.js`) | `ChartContainer` / `Chart` | `Dashboard.jsx` (`/admin/dashboard`) |
| `GET /api/dashboard/reservations` | `getReservations()` (`dashboardService.js`) | `ReservationsTableContainer` / `ReservationsTable` | `Dashboard.jsx` (`/admin/dashboard`) |
