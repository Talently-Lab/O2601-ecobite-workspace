import { Link } from "react-router-dom";
import { useAuthStore } from "../../stores/authStore";

function AdminRoute({ children }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.role);

  if (!isAuthenticated || role?.toLowerCase() !== "admin") {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "60vh",
          padding: "2rem",
          textAlign: "center",
        }}
      >
        <h1 style={{ fontSize: "3rem", marginBottom: "0.5rem" }}>403</h1>
        <h2 style={{ marginBottom: "1rem" }}>Acceso denegado</h2>
        <p style={{ marginBottom: "1.5rem", color: "#555" }}>
          No tienes permisos para acceder a esta página.
        </p>
        <Link to="/" style={{ textDecoration: "underline" }}>
          Volver al inicio
        </Link>
      </div>
    );
  }

  return children;
}

export default AdminRoute;
