import { createContext, useContext, useMemo, useState } from 'react';

export const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [customerInfo, setCustomerInfo] = useState({ name: '', phone: '' });

  const addItem = (variant) => {
    setItems((prev) => {
      const idx = prev.findIndex((it) => it.menuItemId === variant.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          menuItemId: variant.id,
          productId: variant.productId,
          name: `${variant.name} ${variant.variantLabel}`.trim(),
          productName: variant.name,
          variantLabel: variant.variantLabel,
          qtyPerPortion: variant.qtyPerPortion,
          price: variant.price,
          qty: 1,
        },
      ];
    });
  };

  const decrementItem = (menuItemId) => {
    setItems((prev) =>
      prev
        .map((it) => (it.menuItemId === menuItemId ? { ...it, qty: it.qty - 1 } : it))
        .filter((it) => it.qty > 0)
    );
  };

  const clearCart = () => setItems([]);

  const getItemQty = (menuItemId) =>
    items.find((it) => it.menuItemId === menuItemId)?.qty || 0;

  /**
   * Total satuan dasar yang sudah ada di keranjang per productId (E.3)
   */
  const reservedBaseByProduct = useMemo(() => {
    const map = {};
    for (const it of items) {
      map[it.productId] = (map[it.productId] || 0) + it.qty * it.qtyPerPortion;
    }
    return map;
  }, [items]);

  const totalItems = useMemo(
    () => items.reduce((sum, it) => sum + it.qty, 0),
    [items]
  );

  const totalPrice = useMemo(
    () => items.reduce((sum, it) => sum + it.qty * it.price, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        customerInfo,
        setCustomerInfo,
        addItem,
        decrementItem,
        clearCart,
        getItemQty,
        reservedBaseByProduct,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
