import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Save, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Shoe, categories } from '@/data/shoes';
import { toast } from 'sonner';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onShoesUpdate: (shoes: Shoe[]) => void;
}

interface ShoeForm extends Omit<Shoe, 'id' | 'sizes' | 'colors'> {
  sizes: string;
  colors: string;
}

const initialForm: ShoeForm = {
  name: '',
  brand: '',
  price: 0,
  originalPrice: 0,
  image: '',
  category: 'sneakers',
  sizes: '7,8,9,10,11,12',
  colors: 'Black,White',
  description: '',
  rating: 4.0,
  reviews: 0
};

export default function AdminPanel({ isOpen, onClose, onShoesUpdate }: AdminPanelProps) {
  const [shoes, setShoes] = useState<Shoe[]>([]);
  const [editingShoe, setEditingShoe] = useState<Shoe | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ShoeForm>(initialForm);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadShoes();
    }
  }, [isOpen]);

  const loadShoes = () => {
    const savedShoes = localStorage.getItem('shoestore_products');
    if (savedShoes) {
      const parsedShoes = JSON.parse(savedShoes);
      setShoes(parsedShoes);
    } else {
      // Load default shoes from data file
      import('@/data/shoes').then(({ shoes: defaultShoes }) => {
        setShoes(defaultShoes);
        localStorage.setItem('shoestore_products', JSON.stringify(defaultShoes));
      });
    }
  };

  const saveShoes = (updatedShoes: Shoe[]) => {
    localStorage.setItem('shoestore_products', JSON.stringify(updatedShoes));
    setShoes(updatedShoes);
    onShoesUpdate(updatedShoes);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const shoeData: Shoe = {
        ...form,
        id: editingShoe?.id || `shoe-${Date.now()}`,
        sizes: form.sizes.split(',').map(s => parseInt(s.trim())).filter(s => !isNaN(s)),
        colors: form.colors.split(',').map(c => c.trim()).filter(c => c.length > 0),
        originalPrice: form.originalPrice || undefined
      };

      let updatedShoes;
      if (editingShoe) {
        updatedShoes = shoes.map(shoe => shoe.id === editingShoe.id ? shoeData : shoe);
        toast.success('Product updated successfully!');
      } else {
        updatedShoes = [...shoes, shoeData];
        toast.success('Product added successfully!');
      }

      saveShoes(updatedShoes);
      resetForm();
    } catch (error) {
      toast.error('Failed to save product. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (shoe: Shoe) => {
    setEditingShoe(shoe);
    setForm({
      ...shoe,
      sizes: shoe.sizes.join(','),
      colors: shoe.colors.join(','),
      originalPrice: shoe.originalPrice || 0
    });
    setShowForm(true);
  };

  const handleDelete = (shoeId: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      const updatedShoes = shoes.filter(shoe => shoe.id !== shoeId);
      saveShoes(updatedShoes);
      toast.success('Product deleted successfully!');
    }
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingShoe(null);
    setShowForm(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Admin Panel - Product Management</span>
            <Button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Product
            </Button>
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(90vh-120px)]">
          {/* Product List */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Products ({shoes.length})</h3>
            <ScrollArea className="h-full">
              <div className="space-y-3">
                {shoes.map((shoe) => (
                  <Card key={shoe.id} className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex space-x-3">
                        <img
                          src={shoe.image}
                          alt={shoe.name}
                          className="w-16 h-16 object-cover rounded-md"
                        />
                        <div className="flex-1">
                          <h4 className="font-semibold">{shoe.name}</h4>
                          <p className="text-sm text-muted-foreground">{shoe.brand}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline">{shoe.category}</Badge>
                            <span className="text-sm font-medium text-green-600">
                              ${shoe.price}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(shoe)}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(shoe.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </div>

          {/* Product Form */}
          {showForm && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">
                  {editingShoe ? 'Edit Product' : 'Add New Product'}
                </h3>
                <Button variant="ghost" size="sm" onClick={resetForm}>
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <ScrollArea className="h-full">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Product Name</Label>
                      <Input
                        id="name"
                        value={form.name}
                        onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="brand">Brand</Label>
                      <Input
                        id="brand"
                        value={form.brand}
                        onChange={(e) => setForm(prev => ({ ...prev, brand: e.target.value }))}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="image">Image URL</Label>
                    <Input
                      id="image"
                      type="url"
                      value={form.image}
                      onChange={(e) => setForm(prev => ({ ...prev, image: e.target.value }))}
                      placeholder="https://example.com/image.jpg"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="price">Price ($)</Label>
                      <Input
                        id="price"
                        type="number"
                        step="0.01"
                        min="0"
                        value={form.price}
                        onChange={(e) => setForm(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="originalPrice">Original Price ($)</Label>
                      <Input
                        id="originalPrice"
                        type="number"
                        step="0.01"
                        min="0"
                        value={form.originalPrice}
                        onChange={(e) => setForm(prev => ({ ...prev, originalPrice: parseFloat(e.target.value) || 0 }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="category">Category</Label>
                      <Select
                        value={form.category}
                        onValueChange={(value) => setForm(prev => ({ ...prev, category: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.slice(1).map((category) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="sizes">Sizes (comma-separated)</Label>
                      <Input
                        id="sizes"
                        value={form.sizes}
                        onChange={(e) => setForm(prev => ({ ...prev, sizes: e.target.value }))}
                        placeholder="7,8,9,10,11,12"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="colors">Colors (comma-separated)</Label>
                      <Input
                        id="colors"
                        value={form.colors}
                        onChange={(e) => setForm(prev => ({ ...prev, colors: e.target.value }))}
                        placeholder="Black,White,Red"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={form.description}
                      onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
                      rows={3}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="rating">Rating (1-5)</Label>
                      <Input
                        id="rating"
                        type="number"
                        step="0.1"
                        min="1"
                        max="5"
                        value={form.rating}
                        onChange={(e) => setForm(prev => ({ ...prev, rating: parseFloat(e.target.value) || 4.0 }))}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reviews">Review Count</Label>
                      <Input
                        id="reviews"
                        type="number"
                        min="0"
                        value={form.reviews}
                        onChange={(e) => setForm(prev => ({ ...prev, reviews: parseInt(e.target.value) || 0 }))}
                        required
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full" disabled={isLoading}>
                    <Save className="h-4 w-4 mr-2" />
                    {isLoading ? 'Saving...' : editingShoe ? 'Update Product' : 'Add Product'}
                  </Button>
                </form>
              </ScrollArea>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}