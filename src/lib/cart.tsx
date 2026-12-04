import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  priceNpr: number;
  image: string;
  size: string;
  color: string;
  quantity: number;
  availableSizes: string[];
  availableColors: string[];
}

const STORAGE_KEY = "modo_wear_cart_v1";

export function getCartItemKey(productId: string, size: string, color: string): string {
  return `${productId}__${size}__${color}`;
}

export function calculateCartSubtotal(items: Pick<CartItem, "priceNpr" | "quantity">[]): number {
  return items.reduce((sum, item) => sum + item.priceNpr * item.quantity, 0);
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  removeItem: (productId: string, size: string, color: string) => void;
  updateQuantity: (productId: string, size: string, color: string, quantity: number) => void;
  updateVariant: (
    productId: string,
    oldSize: string,
    oldColor: string,
    newSize: string,
    newColor: string,
  ) => void;
  clearCart: () => void;
  subtotal: number;
  totalCount: number;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          setItems(parsed as CartItem[]);
        }
      }
    } catch {
      // Ignore malformed localStorage entries
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, hydrated]);

  const addItem = useCallback((incoming: Omit<CartItem, "quantity"> & { quantity?: number }) => {
    const qty = Math.max(1, Math.min(99, Math.floor(incoming.quantity ?? 1)));
    setItems((prev) => {
      const key = getCartItemKey(incoming.productId, incoming.size, incoming.color);
      const idx = prev.findIndex((i) => getCartItemKey(i.productId, i.size, i.color) === key);
      if (idx >= 0) {
        return prev.map((entry, i) =>
          i === idx ? { ...entry, quantity: Math.min(99, entry.quantity + qty) } : entry,
        );
      }
      return [...prev, { ...incoming, quantity: qty }];
    });
  }, []);

  const removeItem = useCallback((productId: string, size: string, color: string) => {
    const key = getCartItemKey(productId, size, color);
    setItems((prev) => prev.filter((i) => getCartItemKey(i.productId, i.size, i.color) !== key));
  }, []);

  const updateQuantity = useCallback(
    (productId: string, size: string, color: string, quantity: number) => {
      const key = getCartItemKey(productId, size, color);
      if (quantity <= 0) {
        setItems((prev) => prev.filter((i) => getCartItemKey(i.productId, i.size, i.color) !== key));
        return;
      }
      const safeQty = Math.min(99, Math.floor(quantity));
      setItems((prev) =>
        prev.map((i) =>
          getCartItemKey(i.productId, i.size, i.color) === key ? { ...i, quantity: safeQty } : i,
        ),
      );
    },
    [],
  );

  const updateVariant = useCallback(
    (productId: string, oldSize: string, oldColor: string, newSize: string, newColor: string) => {
      const oldKey = getCartItemKey(productId, oldSize, oldColor);
      const newKey = getCartItemKey(productId, newSize, newColor);
      if (oldKey === newKey) return;
      setItems((prev) => {
        const current = prev.find((i) => getCartItemKey(i.productId, i.size, i.color) === oldKey);
        if (!current) return prev;
        const target = prev.find((i) => getCartItemKey(i.productId, i.size, i.color) === newKey);
        if (target) {
          return prev
            .filter((i) => getCartItemKey(i.productId, i.size, i.color) !== oldKey)
            .map((i) =>
              getCartItemKey(i.productId, i.size, i.color) === newKey
                ? { ...i, quantity: Math.min(99, i.quantity + current.quantity) }
                : i,
            );
        }
        return prev.map((i) =>
          getCartItemKey(i.productId, i.size, i.color) === oldKey
            ? { ...i, size: newSize, color: newColor }
            : i,
        );
      });
    },
    [],
  );

  const clearCart = useCallback(() => setItems([]), []);

  const subtotal = useMemo(() => calculateCartSubtotal(items), [items]);
  const totalCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);

  const value = useMemo(
    () => ({
      items,
      isOpen,
      setIsOpen,
      addItem,
      removeItem,
      updateQuantity,
      updateVariant,
      clearCart,
      subtotal,
      totalCount,
    }),
    [items, isOpen, addItem, removeItem, updateQuantity, updateVariant, clearCart, subtotal, totalCount],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}