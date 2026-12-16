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
      
      <RestaurantCardContainer minCards={3} onSelectRestaurant={handleSelectRestaurant} />

    </>
  );
}

export default Home;
