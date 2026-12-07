import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import { useToast } from "./ToastContext";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [menuRefreshTrigger, setMenuRefreshTrigger] = useState(0);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const triggerMenuRefresh = useCallback(() => {
    setMenuRefreshTrigger((prev) => prev + 1);
  }, []);

  const addItem = useCallback(
    (menuItem) => {
      const maxAllowed =
        typeof menuItem.maxServings === "number" ? menuItem.maxServings : Infinity;

      if (!menuItem.canOrder || maxAllowed <= 0) {
        showToast({
          title: "Currently Sold Out",
          message: `${menuItem.name} does not have enough ingredients in stock.`,
          type: "error",
        });
        return;
      }

      setItems((prev) => {
        const existing = prev.find((entry) => entry.id === menuItem.id);
        if (existing) {
          if (existing.quantity + 1 > maxAllowed) {
            showToast({
              title: "Maximum Stock Reached",
              message: `Only ${maxAllowed} serving${maxAllowed === 1 ? "" : "s"} of ${menuItem.name} available right now.`,
              type: "info",
            });
            return prev;
          }
          return prev.map((entry) =>
            entry.id === menuItem.id
              ? {
                  ...entry,
                  quantity: entry.quantity + 1,
                  maxServings: maxAllowed,
                }
              : entry
          );
        }

        return [
          ...prev,
          {
            id: menuItem.id,
            name: menuItem.name,
            category: menuItem.category,
            price: Number(menuItem.price),
            quantity: 1,
            maxServings: maxAllowed,
          },
        ];
      });

      showToast({
        title: "Added to Order",
        message: `${menuItem.name} added to your dispensary bag.`,
        type: "success",
        duration: 2400,
      });
    },
    [showToast]
  );

  const updateQuantity = useCallback(
    (itemId, nextQty) => {
      if (nextQty <= 0) {
        setItems((prev) => prev.filter((entry) => entry.id !== itemId));
        return;
      }

      setItems((prev) =>
        prev.map((entry) => {
          if (entry.id !== itemId) return entry;
          const cap =
            typeof entry.maxServings === "number" ? entry.maxServings : Infinity;
          if (nextQty > cap) {
            showToast({
              title: "Ingredient Stock Limit",
              message: `Only ${cap} serving${cap === 1 ? "" : "s"} of ${entry.name} can be prepared with current stock.`,
              type: "info",
            });
            return { ...entry, quantity: cap };
          }
          return { ...entry, quantity: nextQty };
        })
      );
    },
    [showToast]
  );

  const removeItem = useCallback((itemId) => {
    setItems((prev) => prev.filter((entry) => entry.id !== itemId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart,
        closeCart,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        totalItems,
        subtotal,
        menuRefreshTrigger,
        triggerMenuRefresh,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}