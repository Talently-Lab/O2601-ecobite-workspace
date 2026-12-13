import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainLayout from "./components/layout/MainLayout";
import AdminLayout from "./components/layout/AdminLayout";
import Home from "./pages/Home";
import Search from "./pages/Search";
import Stores from "./pages/Stores";
import Categories from "./pages/Categories";
import Products from "./pages/Products";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Confirm from "./pages/Confirm";
import Details from "./pages/Details";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import CreateSurpluses from "./pages/CreateSurpluses";
import AdminRoute from "./components/auth/AdminRoute";
import LoadingOverlay from "./components/layout/spinner/LoadingOverlay";
import AApruebas from "./pages/AAPruebas";


function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <LoadingOverlay />
      <Routes>

      {/*con header y footer*/}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/buscar" element={<Search />} />
          <Route path="/tiendas" element={<Stores />} />
          <Route path="/categorias" element={<Categories />} />
          <Route path="/productos" element={<Products />} />
          <Route path="/carro" element={<Cart />} />
          <Route path="/pago" element={<Checkout />} />
          <Route path="/confirmacion" element={<Confirm />} />
          <Route path="/detalles" element={<Details />} />
          <Route path="/aapruebas" element={<AApruebas />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Register />} />          
        </Route>

        {/*rutas de administrador*/}
        <Route
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route path="/admin/dashboard" element={<Dashboard />} />
          <Route path="/admin/inventario" element={<CreateSurpluses />} />
        </Route>


      </Routes>
    </BrowserRouter>
  );
}

export default App;