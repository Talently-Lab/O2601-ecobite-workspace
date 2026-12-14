# EcoBite — Documentación del Frontend

Guía práctica y paso a paso para descargar, ejecutar, actualizar y entender el funcionamiento del proyecto **EcoBite (Frontend)**.  
Está pensada para que cualquier integrante del equipo —incluso sin experiencia previa en programación— pueda poner en marcha la aplicación desde cero.

---

## Tecnologías y herramientas principales

- **React 19** y **Vite 8**: base de la interfaz y servidor de desarrollo rápido.
- **React Router 7**: navegación entre páginas sin recargar el navegador.
- **Zustand**: manejo de estado global (sesión del usuario, carrito de compras y estado de la interfaz).
- **Axios**: cliente HTTP para comunicarse con el Backend.
- **CSS nativo**: estilos con variables globales (`variables.css` y `global.css`).
- **Librerías de UI y utilidades**: `react-datepicker` y `date-fns` (selectores de fecha y hora en español), `react-countup` (animación numérica en métricas).
- **FontAwesome** (íconos) y **Google Fonts** (*Plus Jakarta Sans*).

---

## Semana 1: Conexión a GitHub, instalación inicial y actualizaciones

### 1.1 Requisitos previos (solo la primera vez)
1. **Instalar Node.js** (versión 20 o superior): descárgalo desde [nodejs.org](https://nodejs.org/) e instálalo con las opciones por defecto. Esto también instala `npm` (el gestor de paquetes).
2. **Instalar Git**: descárgalo desde [git-scm.com](https://git-scm.com/) si aún no lo tienes.

### 1.2 Descargar el proyecto desde GitHub (primera vez)
Abre una terminal (PowerShell en Windows o Terminal en Mac/Linux) y ejecuta estos comandos en orden:

```bash
# 1. Clonar el repositorio
git clone https://github.com/Talently-Lab/O2601-ecobite-workspace.git

# 2. Entrar a la carpeta del Frontend
cd O2601-ecobite-workspace/ecobite-frontend

# 3. Instalar las dependencias del proyecto
npm install
```

### 1.3 Configurar el archivo `.env`
El frontend necesita saber dónde está funcionando el Backend. Para eso se usa el archivo `.env` en la raíz de `ecobite-frontend/`:

```bash
# En Windows (PowerShell):
Copy-Item .env.example .env

# En Mac / Linux (bash):
cp .env.example .env
```

Verifica que el archivo `.env` contenga la URL del Backend:
```env
VITE_API_URL=http://localhost:3000/api
```

### 1.4 Iniciar el proyecto
```bash
npm run dev
```
Abre tu navegador en **`http://localhost:5173`**.

### 1.5 Actualizar el proyecto desde Github
Cuando se carguen cambios a GitHub, no se requiere volver a clonar todo. Ejecutar dentro de `ecobite-frontend/`:

```bash
# Descargar los últimos cambios desde GitHub
git pull

# Instalar nuevas dependencias (por si alguien agregó una librería nueva)
npm install

# Volver a iniciar
npm run dev
```

---

## Semana 2: Páginas principales y estilos globales

### 2.1 Navegación y páginas con contenido (`src/App.jsx`)
El archivo `src/App.jsx` define todas las rutas de la aplicación usando `BrowserRouter` y `Routes`.  
Las páginas principales activas y con contenido real son:

| Ruta | Página (`src/pages/`) | Descripción |
| :--- | :--- | :--- |
| `/` | `Home.jsx` | Página de inicio con la presentación de EcoBite y secciones principales. |
| `/productos` | `Products.jsx` | Catálogo de excedentes alimentarios disponibles para rescatar. |
| `/pago` | `Checkout.jsx` | Resumen del carrito y confirmación de la reserva/pago. |
| `/login` | `Login.jsx` | Formulario de inicio de sesión. |
| `/registro` | `Register.jsx` | Formulario de registro de nuevos usuarios. |
| `/admin/dashboard` | `Dashboard.jsx` | Panel de administración (protegido, solo para rol `admin`). |
| `/admin/inventario` | `CreateSurpluses.jsx` | Formulario de administración para crear nuevos excedentes (protegido, rol `admin`). |



### 2.2 Variables de estilo globales (`src/styles/`)
Para mantener una apariencia uniforme en toda la web, los estilos base se centralizan en dos archivos:
- **`src/styles/variables.css`**: Define la paleta de colores (`--c-primary`, `--c-accent`, `--c-bg`, `--c-text`, `--c-danger`, etc.), la tipografía (`--font-main`), los radios de borde (`--radius-sm`, `--radius-md`, `--radius-lg`) y medidas de diseño (`--page-gutter`, `--content-max-width`).
- **`src/styles/global.css`**: Aplica reglas generales a toda la página (`box-sizing: border-box`, tipografía base, fondo con patrón SVG, comportamiento de `scroll-behavior: smooth`, y reset básico de botones, enlaces e imágenes).

---

## Semana 3: Layout global y conexión al Backend

### 3.1 Componentes de Layout (`src/components/layout/`)
El diseño general de las páginas públicas se organiza mediante `MainLayout.jsx`, que envuelve cada vista (`<Outlet />`) con:
- **`Header`** (`src/components/layout/header/Header.jsx` y `Navbar.jsx`): Barra superior de navegación. Muestra el logo, enlaces principales, el botón del carrito y alterna dinámicamente entre **Login** y **Logout** según si hay sesión iniciada.
- **`Footer`** (`src/components/layout/Footer.jsx`): Pie de página global. 
- **`CartDrawer`** (`src/components/layout/CartDrawer.jsx`): Panel lateral del carrito disponible desde cualquier vista pública.

### 3.2 Estructura de conexión al Backend (`src/services/`)
Todas las peticiones al servidor se realizan con **Axios**:
- **`src/services/api.js`**: Crea la instancia central de Axios usando `import.meta.env.VITE_API_URL` como URL base. Además incluye **interceptores** que:
  1. Activan y desactivan el indicador de carga global (`LoadingOverlay`) automáticamente en cada petición.
  2. Leen el token JWT guardado en `localStorage` (`"auth-storage"`) y lo envían en la cabecera `Authorization: Bearer <token>`.
- **Archivos de servicios**: Cada módulo tiene su propio archivo en `src/services/` (`authService.js`, `surplusService.js`, `dashboardService.js`, `orderService.js`, `restaurantService.js`) para mantener ordenadas las llamadas a la API.

---

## Semana 4: Formularios de registro, login y contexto de sesión

### 4.1 Formularios (`Login.jsx` y `Register.jsx`)
- **`src/pages/Register.jsx`**: Envía los datos del nuevo usuario (`name`, `email`, `password`) a través de `registerUser()` en `authService.js` (`POST /api/users/register`).
- **`src/pages/Login.jsx`**: Envía las credenciales a través de `loginUser()` en `authService.js` (`POST /api/users/login`). Al recibir respuesta exitosa, guarda los datos del usuario y su token en el estado global.

### 4.2 Contexto de sesión con Zustand (`src/stores/authStore.js`)
La sesión se administra en `useAuthStore` usando **Zustand** con persistencia en `localStorage` bajo la clave `"auth-storage"`:
- **Estado guardado**: `user`, `token`, `role` e `isAuthenticated`.
- **`setAuth(user, token)`**: Guarda el usuario, el token, extrae `user.role` y marca `isAuthenticated: true`.
- **`logout()`**: Limpia la sesión, vacía el carrito (`useCartStore.getState().clearCart()`) y elimina `"auth-storage"` y `"cart-storage"` de `localStorage`.

---

## Semana 5: Flujo del Carrito (`cartStore`) y `CartDrawer`

### 5.1 Funciones del carrito (`src/stores/cartStore.js`)
El carrito usa **Zustand** con persistencia en `localStorage` (`"cart-storage"`). Sus funciones principales son:
- **`addItem({ idProducto, product, quantity })`**: Agrega un producto al carrito. Si ya existe (por `idProducto`), suma la cantidad respetando el stock máximo disponible (`quantityAvailable` / `cantidadDisponible`).
- **`updateQuantity(idProducto, quantity)`**: Actualiza la cantidad de un producto específico sin bajar de `1` ni superar el stock máximo.
- **`removeItem(idProducto)`**: Elimina un producto del carrito filtrando por `idProducto`.
- **`clearCart()`**: Vacía por completo el arreglo `items` del carrito.

### 5.2 Funcionamiento del `CartDrawer` (`src/components/layout/CartDrawer.jsx`)
- **Apertura y cierre**: Se controla desde el estado global `useUiStore` (`src/stores/uiStore.js`) mediante la variable booleana `cartDrawerOpen` y la acción `closeCartDrawer()`.
- **Visualización**: Cuando `cartDrawerOpen` es `true`, se muestra el fondo oscuro (`cart-drawer__backdrop`) y el panel lateral con clase `cart-drawer--open`.
- **Componentes asociados**:
  - `Isologotipo`: Muestra el logo en la cabecera del drawer.
  - `CartCardContainer`: Renderiza la lista de `items` del carrito y recibe `updateQuantity` y `removeItem` para modificar cantidades o eliminar productos.
  - Botón **Checkout**: Redirige a `/pago` (`Checkout.jsx`) y cierra el drawer.

---

## Semana 6: Dashboard de Administrador

### 6.1 Control de acceso por rol (`src/components/auth/AdminRoute.jsx`)
La ruta `/admin/dashboard` está envuelta por el componente `AdminRoute`.  
Este componente verifica en `useAuthStore` que:
1. El usuario esté autenticado (`isAuthenticated === true`).
2. Su rol sea `"admin"` (`role?.toLowerCase() === "admin"`).

Si no cumple ambas condiciones, bloquea el acceso y muestra una pantalla de **Error 403 — Acceso denegado** con un enlace para volver al inicio.

### 6.2 Extracción de datos y endpoints (`src/services/dashboardService.js`)
El panel (`AdminLayout.jsx` + `Dashboard.jsx`) consulta tres endpoints del Backend mediante `dashboardService.js`:
1. **`GET /api/dashboard/stats`** (`getStats`): Obtiene las métricas generales mostradas en las tarjetas (`StatCardContainer`, con animación numérica usando `react-countup`).
2. **`GET /api/dashboard/weekly`** (`getWeekly`): Obtiene los datos semanales de kilogramos rescatados para el gráfico de barras (`ChartContainer` / `Chart`).
3. **`GET /api/dashboard/reservations`** (`getReservations`): Obtiene el listado de reservas para mostrar, ordenar y filtrar por estado en la tabla (`ReservationsTableContainer` / `ReservationsTable`).

### 6.3 Creación de excedentes (`/admin/inventario` — `CreateSurpluses.jsx`)
Dentro del mismo entorno protegido (`AdminRoute` + `AdminLayout`), la ruta `/admin/inventario` permite al administrador registrar nuevos productos excedentes:
- Carga la lista de restaurantes mediante `getRestaurants()` (`restaurantService.js`).
- Utiliza **`react-datepicker`** junto con **`date-fns`** (en español) para seleccionar fechas y horas de preparación y vencimiento.
- Envía el nuevo excedente al Backend mediante `api.js`.

---

## Semana 7: Archivos necesarios para Deploy en Vercel

Para publicar el frontend en **Vercel** de forma limpia, estos son los archivos clave que contienen la configuración necesaria 

1. **`vercel.json`**: Configura las redirecciones (`rewrites`) para que todas las rutas de React Router (`/(.*)`) apunten a `/index.html` y no den error 404 al recargar la página.
2. **`package.json`**: Define los scripts de construcción (`"build": "vite build"`) y las dependencias que Vercel instalará automáticamente.
3. **`vite.config.js`**: Configuración de Vite para empaquetar el proyecto en la carpeta `dist/`.
4. **`.env.example`** (referencia de variables de entorno): Indica que en el panel de Vercel se debe configurar la variable de entorno **`VITE_API_URL`** apuntando a la URL pública del Backend en producción.

La URL de despliegue es https://o2601-ecobite.vercel.app/
