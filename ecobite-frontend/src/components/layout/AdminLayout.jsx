import { Outlet } from "react-router-dom";
import Header from "./header/Header";
import Footer from "./Footer";
import AdminNavbar from "./AdminNavbar";
import "./MainLayout.css";

function AdminLayout() {
  return (
    <div className="main-layout admin-layout">
      <Header />
      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        <AdminNavbar />
        <main className="main-content" style={{ flex: 1, minWidth: 0 }}>
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  );
}

export default AdminLayout;
