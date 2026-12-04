import { create } from "zustand";

const MIN_LOADING_MS = 0; //Temporal para pruebas (remover luego)

export const useUiStore = create((set, get) => ({
  // UI flags
  cartDrawerOpen: false,
  pendingRequests: 0,
  isLoading: false,
  loadingStartedAt: null,
  stopTimeoutId: null,

  // Open / close actions for the cart drawer
  openCartDrawer: () => set({ cartDrawerOpen: true }),
  closeCartDrawer: () => set({ cartDrawerOpen: false }),

  // Global loading counter for concurrent API requests
  startLoading: () => {
    const { stopTimeoutId, isLoading } = get();
    if (stopTimeoutId) {
      clearTimeout(stopTimeoutId);
    }
    set((state) => ({
      pendingRequests: state.pendingRequests + 1,
      isLoading: true,
      loadingStartedAt: isLoading ? state.loadingStartedAt : Date.now(),
      stopTimeoutId: null,
    }));
  },
  stopLoading: () => {
    const nextPending = Math.max(0, get().pendingRequests - 1);
    if (nextPending > 0) {
      set({ pendingRequests: nextPending });
      return;
    }

    const elapsed = Date.now() - (get().loadingStartedAt ?? Date.now());
    const remaining = Math.max(0, MIN_LOADING_MS - elapsed);

    if (remaining === 0) {
      set({
        pendingRequests: 0,
        isLoading: false,
        loadingStartedAt: null,
        stopTimeoutId: null,
      });
      return;
    }

    const timeoutId = setTimeout(() => {
      if (get().pendingRequests === 0) {
        set({
          isLoading: false,
          loadingStartedAt: null,
          stopTimeoutId: null,
        });
      }
    }, remaining);

    set({ pendingRequests: 0, stopTimeoutId: timeoutId });
  },
}));

// Public helpers that can be called from any CTA
export const showCart = () => {
  useUiStore.getState().openCartDrawer();
};

export const hideCart = () => {
  useUiStore.getState().closeCartDrawer();
};
