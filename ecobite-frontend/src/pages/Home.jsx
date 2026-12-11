import { useNavigate } from "react-router-dom";
import Hero from "../components/sections/hero/Hero";

import RestaurantCardContainer from "../components/ui/RestaurantCardContainer";

function Home() {
  const navigate = useNavigate();

  const handleSelectRestaurant = (id, name) => {
    console.log("Restaurant seleccionado ID:", id, "Nombre:", name);
    navigate("/productos", { state: { restaurantName: name } });
  };

  return (
    <>
      <Hero />
      <h1>Soy el contenido del main</h1>
      <RestaurantCardContainer minCards={3} onSelectRestaurant={handleSelectRestaurant} />

    </>
  );
}

export default Home;
