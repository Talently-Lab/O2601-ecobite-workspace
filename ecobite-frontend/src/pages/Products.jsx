import { useLocation } from "react-router-dom";
import ProductCardContainer from "../components/ui/ProductCardContainer";

function Products({ restaurantName: propRestaurantName }) {
    const location = useLocation();
    const restaurantName = propRestaurantName || location.state?.restaurantName || "";

    return (
        <>
            <h1>{restaurantName ? `Productos de ${restaurantName}` : "Soy el contenido del Products"}</h1>
            <ProductCardContainer minCards={restaurantName ? 0 : 1} restaurantName={restaurantName} />
        </>
    );
}
export default Products