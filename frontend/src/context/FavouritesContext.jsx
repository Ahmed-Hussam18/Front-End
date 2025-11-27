import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { favouritesAPI } from '../utils/api';

const FavouritesContext = createContext(null);

export const useFavourites = () => {
  const context = useContext(FavouritesContext);
  if (!context) {
    throw new Error('useFavourites must be used within FavouritesProvider');
  }
  return context;
};

export const FavouritesProvider = ({ children }) => {
  const { user } = useAuth();
  const [favourites, setFavourites] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      loadFavourites();
    } else {
      setFavourites([]);
    }
  }, [user]);

  const loadFavourites = async (silent = false) => {
    if (!user) return;
    if (!silent) setLoading(true);
    try {
      const response = await favouritesAPI.getFavourites(user.id);
      setFavourites(response.data);
    } catch (error) {
      console.error('Error loading favourites:', error);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const addToFavourites = async (product) => {
    if (!user) return;

    // Prevent duplicates
    if (favourites.some(item => item.productId === product.id)) {
      return;
    }

    // Optimistic update
    const tempId = Date.now();
    const optimisticItem = {
      id: tempId,
      userId: user.id,
      productId: product.id,
      product: product,
    };

    setFavourites(prev => [...prev, optimisticItem]);

    try {
      const response = await favouritesAPI.addToFavourites({
        userId: user.id,
        productId: product.id,
        product: product,
      });

      // Update the optimistic item with the real ID from server
      const newItem = response.data;
      setFavourites(prev => prev.map(item =>
        item.id === tempId ? newItem : item
      ));
    } catch (error) {
      console.error('Error adding to favourites:', error);
      setFavourites(prev => prev.filter(item => item.id !== tempId)); // Rollback
    }
  };

  const removeFromFavourites = async (id) => {
    if (!user) return;

    const previousFavourites = [...favourites];
    const itemToRemove = favourites.find(item => item.id === id);

    if (!itemToRemove) return;

    // Optimistic update
    setFavourites(prev => prev.filter(item => item.id !== id));

    try {
      await favouritesAPI.removeFromFavourites(id);
    } catch (error) {
      console.error('Error removing from favourites:', error);
      setFavourites(previousFavourites); // Rollback
    }
  };

  return (
    <FavouritesContext.Provider
      value={{
        favourites,
        addToFavourites,
        removeFromFavourites,
        loading,
      }}
    >
      {children}
    </FavouritesContext.Provider>
  );
};
