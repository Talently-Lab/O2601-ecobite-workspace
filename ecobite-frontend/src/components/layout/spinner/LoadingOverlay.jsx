import { useUiStore } from "../../../stores/uiStore";
import Spinner from "./Spinner";
import "./LoadingOverlay.css";

function LoadingOverlay() {
  const isLoading = useUiStore((state) => state.isLoading);

  if (!isLoading) return null;

  return (
    <div
      className="loading-overlay"
      role="status"
      aria-live="polite"
      aria-label="Cargando"
    >
      <Spinner />
    </div>
  );
}

export default LoadingOverlay;
