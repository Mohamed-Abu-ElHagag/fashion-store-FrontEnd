import { Product } from './product.model';

export interface CartItem {
  product_id: Product; 
  quantity: number;
  price_at_addition: number;
}

export interface GetCartResponse {
  _id: string;
  user_id: string;
  items: CartItem[];
  total_price: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface AddToCartResponse {
  message: string;
  cart: {
    items: CartItem[];
    total_price: number;
  };
}