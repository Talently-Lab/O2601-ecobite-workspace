import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useCartStore } from "./cartStore";

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      role: null,
      isAuthenticated: false,

      // Guardar sesión actual con usuario, token y rol
      setAuth: (user, token) =>
        set({
          user,
          token,
          role: user?.role ?? null,
          isAuthenticated: true,
        }),

      // Limpia la sesión, el carrito y el localStorage
      logout: () => {
        set({
          user: null,
          token: null,
          role: null,
          isAuthenticated: false,
        });
        useCartStore.getState().clearCart();
        localStorage.removeItem("auth-storage");
        localStorage.removeItem("cart-storage");
      },
    }),
    {
      name: "auth-storage", // Clave en localStorage
    }
  )
);
