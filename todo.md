# Shoe Store Simulator - MVP Implementation Plan

## Core Features to Implement:
1. **Product Display**: Grid of shoes with images, names, prices
2. **Shopping Cart**: Add/remove items, quantity management
3. **Product Details**: Modal/page for individual shoe details
4. **Categories**: Filter shoes by type (sneakers, boots, dress shoes, etc.)
5. **Search**: Basic search functionality
6. **Checkout Simulation**: Simple checkout process

## Files to Create/Modify:
1. `src/pages/Index.tsx` - Main store page with product grid
2. `src/components/ProductCard.tsx` - Individual shoe product card
3. `src/components/ShoppingCart.tsx` - Cart sidebar/modal
4. `src/components/ProductModal.tsx` - Product details modal
5. `src/components/Header.tsx` - Navigation with cart icon
6. `src/components/CategoryFilter.tsx` - Category filtering
7. `src/data/shoes.ts` - Mock shoe data
8. `src/hooks/useCart.tsx` - Cart state management
9. `index.html` - Update title to "Shoe Store Simulator"

## Implementation Strategy:
- Use React hooks for state management
- Implement responsive design with Tailwind CSS
- Use shadcn/ui components for consistent UI
- Create realistic shoe data with images
- Simulate real shopping experience with cart persistence