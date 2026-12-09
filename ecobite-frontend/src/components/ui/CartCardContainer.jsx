import React from "react";
import { useNavigate } from "react-router-dom";
import { useUiStore } from "../../stores/uiStore";
import CartCard from "./CartCard";
import "./CartCardContainer.css";

function CartCardContainer({ items = [], onUpdateQuantity, onRemove }) {
  const navigate = useNavigate();
  const closeCartDrawer = useUiStore((state) => state.closeCartDrawer);

  const handleGoToProducts = () => {
    closeCartDrawer();
    navigate("/productos");
  };

  if (items.length === 0) {
    return (
      <div className="cart-card-container__empty">
        <p className="cart-card-container__empty-msg">Tu carrito está vacío</p>
        <button
          type="button"
          className="cart-card-container__empty-btn"
          onClick={handleGoToProducts}
        >
          Ver productos
        </button>
      </div>
    );
  }

  return (
    <div className="cart-card-container">
      {items.map((item, index) => (
        <CartCard
          key={item.idProducto || item.id || `cart-item-${index}`}
          item={item}
          onUpdateQuantity={onUpdateQuantity}
          onRemove={onRemove}
        />
      ))}
    </div>
  );
}

export default CartCardContainer;
