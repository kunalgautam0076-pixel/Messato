import { useState, useEffect } from "react";
import { CartContext } from "./CartContext";

const CartProvider = ({ children }) => {
  const user =
    typeof window !== "undefined"
      ? JSON.parse(localStorage.getItem("user"))
      : null;

  const cartKey = user ? `cart_${user.id}` : "cart_guest";

  const [cart, setCart] = useState(() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(localStorage.getItem(cartKey)) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    localStorage.setItem(cartKey, JSON.stringify(cart));
    window.dispatchEvent(new Event("cart-updated"));
  }, [cart, cartKey]);

  /* =========================
     ✅ ADD TO CART (FIXED)
  ========================== */
  const addToCart = (item) => {
    if (!item || !item.id) return;

    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);

      if (existing) {
        return prev.map((c) =>
          c.id === item.id
            ? {
                ...c,
                quantity: c.quantity + 1, // ✅ keep meal_time intact
              }
            : c
        );
      }

      return [
        ...prev,
        {
          ...item,
          quantity: 1,
          meal_time: item.meal_time || "Unknown", // ✅ GUARANTEED
          
        },
      ];
    });
  };

  /* =========================
     UPDATE QUANTITY
  ========================== */
  const updateQty = (id, type) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id
            ? {
                ...item,
                quantity:
                  type === "inc"
                    ? item.quantity + 1
                    : item.quantity - 1,
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  /* =========================
     CLEAR CART
  ========================== */
  const clearCart = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem(cartKey);
      window.dispatchEvent(new Event("cart-updated"));
    }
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
