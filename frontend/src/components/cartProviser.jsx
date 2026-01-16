import { useState } from "react";
import { CartContext } from "./CartContext";

const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
      return [];
    }
  });

  // ➕ Add to cart
  const addToCart = (item) => {
    if (!item || !item.id) return;

    setCart((prev) => {
      const updated = [...prev];
      const existing = updated.find((c) => c.id === item.id);

      if (existing) {
        existing.quantity += 1;
      } else {
        updated.push({ ...item, quantity: 1 });
      }

      localStorage.setItem("cart", JSON.stringify(updated));
      return updated;
    });
  };

  // ➕➖ Update quantity
  const updateQty = (id, type) => {
    setCart((prev) => {
      const updated = prev
        .map((item) => {
          if (item.id !== id) return item;

          const qty =
            type === "inc"
              ? item.quantity + 1
              : item.quantity - 1;

          return { ...item, quantity: qty };
        })
        .filter((item) => item.quantity > 0);

      localStorage.setItem("cart", JSON.stringify(updated));
      return updated;
    });
  };

  // ❌ Clear cart
  const clearCart = () => {
    localStorage.removeItem("cart");
    setCart([]);
  };

  return (
    <CartContext.Provider
      value={{ cart, addToCart, updateQty, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
};

export default CartProvider;
