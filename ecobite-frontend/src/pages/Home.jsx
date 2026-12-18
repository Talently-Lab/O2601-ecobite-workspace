import { useNavigate } from "react-router-dom";
import Hero from "../components/sections/hero/Hero";

import RestaurantCardContainer from "../components/ui/RestaurantCardContainer";

function Home() {
  const navigate = useNavigate();

  const handleSelectRestaurant = (id, name) => {
    navigate("/productos", { state: { restaurantName: name } });
  };

  return (
    <>
      <Hero />

      <div className="page-section-header">
        <h2 className="page-section-header__title">Restaurantes disponibles</h2>
        <button
          type="button"
          className="page-section-header__btn"
          onClick={() => navigate("/productos")}
        >
          Ver productos
        </button>
      </div>

      <RestaurantCardContainer minCards={3} onSelectRestaurant={handleSelectRestaurant} />

    </>
  );
}

export default Home;
