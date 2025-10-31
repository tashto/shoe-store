import { createContext, useContext, useState, ReactNode } from 'react';
import { Shoe } from '@/data/shoes';

interface CartItem extends Shoe {
  quantity: number;
  selectedSize: number;
  selectedColor: string;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (shoe: Shoe, size: number, color: string, quantity?: number) => void;
  removeFromCart: (id: string, size: number, color: string) => void;
  updateQuantity: (id: string, size: number, color: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const addToCart = (shoe: Shoe, size: number, color: string, quantity = 1) => {
    setItems(prev => {
      const existingItem = prev.find(
        item => item.id === shoe.id && item.selectedSize === size && item.selectedColor === color
      );

      if (existingItem) {
        return prev.map(item =>
          item.id === shoe.id && item.selectedSize === size && item.selectedColor === color
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }

      return [...prev, { ...shoe, quantity, selectedSize: size, selectedColor: color }];
    });
  };

  const removeFromCart = (id: string, size: number, color: string) => {
    setItems(prev => prev.filter(
      item => !(item.id === id && item.selectedSize === size && item.selectedColor === color)
    ));
  };

  const updateQuantity = (id: string, size: number, color: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id, size, color);
      return;
    }

    setItems(prev =>
      prev.map(item =>
        item.id === id && item.selectedSize === size && item.selectedColor === color
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const getTotalItems = () => {
    return items.reduce((total, item) => total + item.quantity, 0);
  };

  const getTotalPrice = () => {
    return items.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  return (
    <CartContext.Provider value={{
      items,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getTotalItems,
      getTotalPrice,
      isOpen,
      setIsOpen
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}