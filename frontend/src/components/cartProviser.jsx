import { useState, useEffect } from "react";
import { CartContext } from "./CartContext";

const CartProvider = ({ children }) => {
  // 🔐 Logged-in user
  const user = JSON.parse(localStorage.getItem("user"));
  const cartKey = user ? `cart_${user.id}` : "cart_guest";

  // 🛒 Cart state
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(cartKey)) || [];
    } catch {
      return [];
    }
  });

  /* =====================
     SYNC CART TO STORAGE
  ===================== */
  useEffect(() => {
    localStorage.setItem(cartKey, JSON.stringify(cart));
    window.dispatchEvent(new Event("cart-updated"));
  }, [cart, cartKey]);

  /* =====================
     ADD TO CART
  ===================== */
  const addToCart = (item) => {
    if (!item || !item.id) return;

    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);

      if (existing) {
        return prev.map((c) =>
          c.id === item.id
            ? { ...c, quantity: c.quantity + 1 }
            : c
        );
      }

      return [
        ...prev,
        {
          ...item,          // ✅ keeps vendor_id
          quantity: 1,
        },
      ];
    });
  };

  /* =====================
     UPDATE QUANTITY
  ===================== */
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

  /* =====================
     CLEAR CART
  ===================== */
  const clearCart = () => {
    localStorage.removeItem(cartKey);
    setCart([]);
    window.dispatchEvent(new Event("cart-updated"));
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQty,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export default CartProvider;
