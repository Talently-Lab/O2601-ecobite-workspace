import { useLocation, useNavigate } from "react-router-dom";
import ProductCardContainer from "../components/ui/ProductCardContainer";

function Products({ restaurantName: propRestaurantName }) {
    const location = useLocation();
    const navigate = useNavigate();
    const restaurantName = propRestaurantName || location.state?.restaurantName || "";

    return (
        <>
            <div className="page-section-header">
                <h2 className="page-section-header__title">
                    {restaurantName || "Todos los productos"}
                </h2>
                <button
                    type="button"
                    className="page-section-header__btn"
                    onClick={() => navigate("/")}
                >
                    Ver restaurantes
                </button>
            </div>
            <ProductCardContainer minCards={restaurantName ? 0 : 1} restaurantName={restaurantName} />
        </>
    );
}
export default Products