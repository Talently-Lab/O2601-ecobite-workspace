import { useState } from "react";
import { NavLink } from "react-router-dom";
import "./AdminNavbar.css";

const ADMIN_LINKS = [
  { label: "Dashboard", to: "/admin/dashboard", icon: "fa-solid fa-align-justify" },
  { label: "Reportes", to: "/admin/reportes", icon: "fa-solid fa-database" },
  { label: "Calendario", to: "/admin/calendario", icon: "fa-regular fa-calendar" },
  { label: "Pedidos", to: "/admin/pedidos", icon: "fa-regular fa-pen-to-square" },
  { label: "Inventario", to: "/admin/inventario", icon: "fa-regular fa-clipboard" },
  { label: "Reservas", to: "/admin/reservas", icon: "fa-solid fa-arrow-turn-up rotate-90" },
];

function AdminNavbar() {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <aside
      className={`admin-navbar ${isOpen ? "admin-navbar--open" : "admin-navbar--closed"}`}
      aria-label="Menú de administración"
    >
      <button
        type="button"
        className="admin-navbar__toggle"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Cerrar menú" : "Abrir menú"}
        aria-expanded={isOpen}
      >
        <i className={`fa-solid ${isOpen ? "fa-chevron-left" : "fa-chevron-right"}`} />
      </button>

      {isOpen && (
        <nav className="admin-navbar__nav">
          {ADMIN_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `admin-navbar__link ${isActive ? "admin-navbar__link--active" : ""}`
              }
            >
            <i className={item.icon}></i>
            <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      )}
      {!isOpen && (
        <nav className="admin-navbar__nav">
          {ADMIN_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              title={item.label}
              className={({ isActive }) =>
                `admin-navbar__link ${isActive ? "admin-navbar__link--active" : ""}`
              }
            >
            <i className={item.icon}></i>
            <span>...</span>
            </NavLink>
          ))}
        </nav>
      )}      
    </aside>
  );
}

export default AdminNavbar;
