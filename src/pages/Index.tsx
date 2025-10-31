import { useState, useMemo } from 'react';
import Header from '@/components/Header';
import CategoryFilter from '@/components/CategoryFilter';
import ProductCard from '@/components/ProductCard';
import ProductModal from '@/components/ProductModal';
import ShoppingCart from '@/components/ShoppingCart';
import AuthModal from '@/components/AuthModal';
import AdminPanel from '@/components/AdminPanel';
import UserProfile from '@/components/UserProfile';
import { CartProvider } from '@/hooks/useCart';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { useShoes } from '@/hooks/useShoes';
import { Shoe } from '@/data/shoes';

function StoreContent() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedShoe, setSelectedShoe] = useState<Shoe | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const { shoes, updateShoes } = useShoes();
  const { isLoading } = useAuth();

  const filteredShoes = useMemo(() => {
    return shoes.filter(shoe => {
      const matchesCategory = selectedCategory === 'all' || shoe.category === selectedCategory;
      const matchesSearch = shoe.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           shoe.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           shoe.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [shoes, selectedCategory, searchQuery]);

  const handleQuickView = (shoe: Shoe) => {
    setSelectedShoe(shoe);
    setIsProductModalOpen(true);
  };

  const handleCloseProductModal = () => {
    setIsProductModalOpen(false);
    setSelectedShoe(null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">👟</div>
          <p className="text-muted-foreground">Loading ShoeStore...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header 
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onAuthModalOpen={() => setIsAuthModalOpen(true)}
        onProfileOpen={() => setIsProfileOpen(true)}
        onAdminPanelOpen={() => setIsAdminPanelOpen(true)}
      />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Discover Your Perfect Shoes</h2>
          <p className="text-muted-foreground">
            Browse our collection of premium footwear from top brands
          </p>
        </div>

        <CategoryFilter
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
        />

        {filteredShoes.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">👟</div>
            <h3 className="text-xl font-semibold mb-2">No shoes found</h3>
            <p className="text-muted-foreground">
              Try adjusting your search or category filter
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredShoes.map((shoe) => (
              <ProductCard
                key={shoe.id}
                shoe={shoe}
                onQuickView={handleQuickView}
              />
            ))}
          </div>
        )}
      </main>

      <ProductModal
        shoe={selectedShoe}
        isOpen={isProductModalOpen}
        onClose={handleCloseProductModal}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      <AdminPanel
        isOpen={isAdminPanelOpen}
        onClose={() => setIsAdminPanelOpen(false)}
        onShoesUpdate={updateShoes}
      />

      <UserProfile
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
      />

      <ShoppingCart />
    </div>
  );
}

export default function Index() {
  return (
    <AuthProvider>
      <CartProvider>
        <StoreContent />
      </CartProvider>
    </AuthProvider>
  );
}