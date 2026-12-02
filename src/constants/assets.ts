import type { FoodCategory } from '../types';

export const GENERATED_IMAGES = {
  heroKitchen: '/src/assets/images/hero_foodshare_kitchen_1796214878500.jpg',
  communityDelivery: '/src/assets/images/about_community_delivery_1796214879106.jpg',
  cookedMeals: '/src/assets/images/food_cooked_meals_1796214879695.jpg',
  bakeryBread: '/src/assets/images/food_bakery_bread_1796214880035.jpg',
  freshProduce: '/src/assets/images/food_fresh_produce_1796214881258.jpg',
} as const;

export function getCategoryImage(category: FoodCategory): string {
  switch (category) {
    case 'Cooked Meals':
      return GENERATED_IMAGES.cookedMeals;
    case 'Bakery & Bread':
      return GENERATED_IMAGES.bakeryBread;
    case 'Fresh Produce':
      return GENERATED_IMAGES.freshProduce;
    case 'Packaged & Dry Goods':
      return GENERATED_IMAGES.communityDelivery;
    case 'Dairy & Beverages':
      return GENERATED_IMAGES.freshProduce;
    default:
      return GENERATED_IMAGES.cookedMeals;
  }
}
