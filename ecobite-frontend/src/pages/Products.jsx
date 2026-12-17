import { useLocation } from "react-router-dom";
import ProductCardContainer from "../components/ui/ProductCardContainer";

function Products({ restaurantName: propRestaurantName }) {
    const location = useLocation();
    const restaurantName = propRestaurantName || location.state?.restaurantName || "";

    return (
        <>
            <ProductCardContainer minCards={restaurantName ? 0 : 1} restaurantName={restaurantName} />
        </>
    );
}
export default Products