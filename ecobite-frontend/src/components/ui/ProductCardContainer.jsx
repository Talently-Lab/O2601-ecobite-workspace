import React, { useEffect, useRef, useState } from "react";
import ProductCard from "./ProductCard";
import { getProductos } from "../../services/surplusService";
import "./ProductCardContainer.css";

function ProductCardContainer({ onSelectProduct, onAddToCart, minCards = 0, params = {}, restaurantName = "" }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const gridRef = useRef(null);

  const handleScroll = (direction) => {
    const container = gridRef.current;
    if (!container) return;
    const firstCard = container.firstElementChild;
    const gap = parseFloat(getComputedStyle(container).gap) || 20;
    const step = (firstCard ? firstCard.getBoundingClientRect().width : container.clientWidth * 0.75) + gap;
    container.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  useEffect(() => {
    let isMounted = true;

    const fetchProducts = async () => {
      try {
        const data = await getProductos(params);
        if (!isMounted) return;

        // Aseguramos obtener la lista devuelta por la API
        const list = Array.isArray(data) ? data : (data?.data || []);
        setProducts(list);
      } catch (error) {
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  const normalizedRestaurantFilter = restaurantName?.trim().toLowerCase();
  const filteredProducts = normalizedRestaurantFilter
    ? products.filter((product) => {
        const productRestaurantName =
          product?.nombreRestaurant ||
          product?.restaurant?.name ||
          product?.restaurantName ||
          "";
        return productRestaurantName.trim().toLowerCase() === normalizedRestaurantFilter;
      })
    : products;

  // Lógica de cards:
  // Si se define un minCards > 0 (ej. destacados o previews), garantiza al menos esa cantidad usando defaults
  // Si minCards es 0 (ej. listados, catálogo o búsquedas), solo renderiza los productos devueltos
  const totalCardsToRender = Math.max(filteredProducts.length, minCards);
  const cards = [];

  for (let i = 0; i < totalCardsToRender; i++) {
    const productData = filteredProducts[i]; // Datos de la API o undefined si es de relleno

    cards.push(
      <ProductCard
        key={productData?.id || `fallback-product-${i}`}
        product={productData}
        onSelect={onSelectProduct}
        onAddToCart={onAddToCart}
      />
    );
  }

  return (
    <section className="product-card-container">
      {loading ? (
        <div className="product-card-container__state">
          Cargando productos...
        </div>
      ) : cards.length === 0 ? (
        <div className="product-card-container__state">
          No se encontraron productos disponibles.
        </div>
      ) : (
        <div className="product-card-container__carousel-wrapper">
          <button
            type="button"
            className="product-card-container__nav-btn product-card-container__nav-btn--prev"
            onClick={() => handleScroll(-1)}
            aria-label="Anterior"
          >
            &lt;
          </button>
          <div className="product-card-container__grid" ref={gridRef}>
            {cards}
          </div>
          <button
            type="button"
            className="product-card-container__nav-btn product-card-container__nav-btn--next"
            onClick={() => handleScroll(1)}
            aria-label="Siguiente"
          >
            &gt;
          </button>
        </div>
      )}
    </section>
  );
}

export default ProductCardContainer;
