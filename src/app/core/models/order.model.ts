export interface OrderItem {
  product_id: {
    _id: string;
    name: string;
    price: number;
    image_url?: string;
  };
  quantity: number;
  price: number;
}

export interface Order {
 _id: string;
  // ✅ التعديل هنا: الـ user_id هو Object وليس string
  user_id: {
    _id: string;
    full_name: string;
    email: string;
  };
  items: OrderItem[]; 
  total_amount: number;
  shipping_address: string;
  phone_number: string;
  status: 'pending' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: string;
}

export interface OrderRequest {
  shipping_address: string;
  phone_number: string;
}

export interface OrderResponse {
  message: string;
  order: {
    _id: string;
    user_id: string;
    items: OrderItem[];
    total_amount: number;
    shipping_address: string;
    phone_number: string;
    status: string;
    createdAt: string;
  };
}