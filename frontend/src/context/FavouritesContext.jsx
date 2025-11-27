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

    // Optimistic update
    const tempId = Date.now(); // Temporary ID for UI
    const optimisticItem = {
      id: tempId,
      userId: user.id,
      productId: product.id,
      product: product,
    };

    setFavourites(prev => [...prev, optimisticItem]);

    try {
      await favouritesAPI.addToFavourites({
        userId: user.id,
        productId: product.id,
        product: product,
      });
      loadFavourites(true); // Silent reload to get real ID
    } catch (error) {
      console.error('Error adding to favourites:', error);
      setFavourites(prev => prev.filter(item => item.id !== tempId)); // Rollback
    }
  };

  const removeFromFavourites = async (id) => {
    if (!user) return;

    const previousFavourites = [...favourites];

    // Optimistic update
    setFavourites(prev => prev.filter(item => item.id !== id));

    try {
      await favouritesAPI.removeFromFavourites(id);
      // No need to reload if successful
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

