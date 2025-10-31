import { useState } from 'react';
import { Star, ShoppingCart } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Shoe } from '@/data/shoes';
import { useCart } from '@/hooks/useCart';
import ProductModal from '@/components/ProductModal';
import { toast } from 'sonner';

interface ProductCardProps {
  shoe: Shoe;
}

export default function ProductCard({ shoe }: ProductCardProps) {
  const { addToCart } = useCart();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Add with default selections
    const defaultSize = shoe.sizes[0];
    const defaultColor = shoe.colors[0];
    
    addToCart({
      ...shoe,
      selectedSize: defaultSize,
      selectedColor: defaultColor,
      quantity: 1
    });
    
    toast.success(`${shoe.name} added to cart!`);
  };

  const handleImageError = () => {
    setImageError(true);
  };

  const fallbackImage = "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=400&fit=crop";

  return (
    <>
      <Card 
        className="group cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
        onClick={() => setIsModalOpen(true)}
      >
        <CardContent className="p-0">
          <div className="relative overflow-hidden rounded-t-lg">
            <img
              src={imageError ? fallbackImage : shoe.image}
              alt={shoe.name}
              className="w-full h-64 object-cover transition-transform duration-300 group-hover:scale-105"
              onError={handleImageError}
              loading="lazy"
            />
            {shoe.originalPrice && (
              <Badge className="absolute top-2 left-2 bg-red-500 hover:bg-red-600">
                Sale
              </Badge>
            )}
          </div>
          
          <div className="p-4 space-y-3">
            <div>
              <p className="text-sm text-muted-foreground">{shoe.brand}</p>
              <h3 className="font-semibold text-lg leading-tight">{shoe.name}</h3>
            </div>
            
            <div className="flex items-center space-x-1">
              <div className="flex items-center">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.floor(shoe.rating)
                        ? 'text-yellow-400 fill-current'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-muted-foreground">
                ({shoe.reviews})
              </span>
            </div>
            
            <p className="text-sm text-muted-foreground line-clamp-2">
              {shoe.description}
            </p>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-2xl font-bold text-green-600">
                  ${shoe.price}
                </span>
                {shoe.originalPrice && (
                  <span className="text-lg text-muted-foreground line-through">
                    ${shoe.originalPrice}
                  </span>
                )}
              </div>
              
              <Button
                size="sm"
                onClick={handleAddToCart}
                className="flex items-center space-x-1"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>Add</span>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <ProductModal
        shoe={shoe}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}