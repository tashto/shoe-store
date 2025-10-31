import { useState, useEffect } from 'react';
import { Shoe, shoes as defaultShoes } from '@/data/shoes';

export function useShoes() {
  const [shoes, setShoes] = useState<Shoe[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadShoes();
  }, []);

  const loadShoes = () => {
    const savedShoes = localStorage.getItem('shoestore_products');
    if (savedShoes) {
      try {
        const parsedShoes = JSON.parse(savedShoes);
        setShoes(parsedShoes);
      } catch (error) {
        console.error('Error parsing saved shoes:', error);
        setShoes(defaultShoes);
        localStorage.setItem('shoestore_products', JSON.stringify(defaultShoes));
      }
    } else {
      setShoes(defaultShoes);
      localStorage.setItem('shoestore_products', JSON.stringify(defaultShoes));
    }
    setIsLoading(false);
  };

  const updateShoes = (newShoes: Shoe[]) => {
    setShoes(newShoes);
    localStorage.setItem('shoestore_products', JSON.stringify(newShoes));
  };

  return {
    shoes,
    isLoading,
    updateShoes,
    refreshShoes: loadShoes
  };
}