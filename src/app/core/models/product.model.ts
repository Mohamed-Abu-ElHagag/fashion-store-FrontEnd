export interface Category {
  _id: string;
  name: string;
  slug: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock_quantity: number;
  category_id: Category;
  image: string; // تم التوحيد هنا ✅
  is_deleted: boolean;
  created_at: Date;
}

export interface ProductResponse {
  products: Product[];
  total?: number;
}