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

  const loadFavourites = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const response = await favouritesAPI.getFavourites(user.id);
      setFavourites(response.data);
    } catch (error) {
      console.error('Error loading favourites:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToFavourites = async (product) => {
    if (!user) return;
    try {
      await favouritesAPI.addToFavourites({
        userId: user.id,
        productId: product.id,
        product: product,
      });
      loadFavourites();
    } catch (error) {
      console.error('Error adding to favourites:', error);
    }
  };

  const removeFromFavourites = async (id) => {
    if (!user) return;
    try {
      await favouritesAPI.removeFromFavourites(id);
      loadFavourites();
    } catch (error) {
      console.error('Error removing from favourites:', error);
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

