import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { cartAPI } from '../utils/api';

const CartContext = createContext(null);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      loadCart();
    } else {
      setCartItems([]);
    }
  }, [user]);

  const loadCart = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const response = await cartAPI.getCart(user.id);
      setCartItems(response.data);
    } catch (error) {
      console.error('Error loading cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (product) => {
    if (!user) return;
    try {
      const existingItem = cartItems.find(
        (item) => item.productId === product.id
      );
      if (existingItem) {
        await cartAPI.updateCart(existingItem.id, {
          quantity: existingItem.quantity + 1,
        });
      } else {
        await cartAPI.addToCart({
          userId: user.id,
          productId: product.id,
          product: product,
          quantity: 1,
        });
      }
      loadCart();
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
  };

  const updateQuantity = async (id, quantity) => {
    if (!user) return;
    try {
      if (quantity <= 0) {
        await removeFromCart(id);
      } else {
        await cartAPI.updateCart(id, { quantity });
        loadCart();
      }
    } catch (error) {
      console.error('Error updating cart:', error);
    }
  };

  const removeFromCart = async (id) => {
    if (!user) return;
    try {
      await cartAPI.removeFromCart(id);
      loadCart();
    } catch (error) {
      console.error('Error removing from cart:', error);
    }
  };

  const clearCart = async () => {
    if (!user) return;
    try {
      await cartAPI.clearCart(user.id);
      loadCart();
    } catch (error) {
      console.error('Error clearing cart:', error);
    }
  };

  const getTotalPrice = () => {
    return cartItems.reduce(
      (total, item) => total + item.product.price * item.quantity,
      0
    );
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        getTotalPrice,
        loading,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

