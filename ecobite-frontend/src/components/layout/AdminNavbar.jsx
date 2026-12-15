import { useState } from "react";
import { NavLink } from "react-router-dom";
import "./AdminNavbar.css";

const ADMIN_LINKS = [
  { label: "Dashboard", to: "/admin/dashboard", icon: "fa-solid fa-align-justify", className: "" },
  { label: "Reportes", to: "", icon: "fa-solid fa-database", className: "stroke-text disabled-text" },
  { label: "Calendario", to: "", icon: "fa-regular fa-calendar", className: "stroke-text disabled-text" },
  { label: "Pedidos", to: "", icon: "fa-regular fa-pen-to-square", className: "stroke-text disabled-text" },
  { label: "Inventario", to: "/admin/inventario", icon: "fa-regular fa-clipboard", className: "" },
  { label: "Reservas", to: "", icon: "fa-solid fa-arrow-turn-up rotate-90", className: "stroke-text disabled-text" },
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
              key={item.label}
              to={item.to || "#"}
              onClick={(e) => {
                if (!item.to) e.preventDefault();
              }}
              className={({ isActive }) =>
                `admin-navbar__link ${item.to && isActive ? "admin-navbar__link--active" : ""}`
              }
            >
            <i className={item.icon}></i>
            <span className={item.className}>{item.label}</span>
            </NavLink>


          ))}
        </nav>
      )}
      {!isOpen && (
        <nav className="admin-navbar__nav">
          {ADMIN_LINKS.map((item) => (
            <NavLink
              key={item.label}
              to={item.to || "#"}
              title={item.label}
              onClick={(e) => {
                if (!item.to) e.preventDefault();
              }}
              className={({ isActive }) =>
                `admin-navbar__link ${item.to && isActive ? "admin-navbar__link--active" : ""}`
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
