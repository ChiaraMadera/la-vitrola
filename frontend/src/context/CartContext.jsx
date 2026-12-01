import { createContext, useContext, useState } from "react";

const CartContext = createContext(null);

// TODO (Integrante 3): Implement addItem, updateQuantity (respecting stock), removeItem, clearCart, subtotal and total.
export function CartProvider({ children }) {
  const [items, setItems] = useState([]);

  const value = {
    items,
    setItems,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
