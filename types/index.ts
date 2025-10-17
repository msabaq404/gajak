// Based on your schema.sql

export interface Category {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  image_url: string | null;
  slug: string
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  slug: string;
  is_popular: boolean;
  category_id: string;
  category?: string | null;
  image_url: string | null;
  created_at?: string;
  updated_at?: string;
  
  // This is for the joined data from Supabase in the GET request
  // It holds the full category object.
  categories?: { name: string } | null;

  // This is a flattened version for easier use in components.
  category_slug: string;
}

export interface OrderItem {
  quantity: number;
  unit_price: number;
  products: {
    name: string;
    image_url: string | null;
  };
}

export interface Order {
  id: string;
  created_at: string;
  total_amount: number;
  status: string;
  order_items: OrderItem[];
}

export interface AdminOrderItem {
  quantity: number;
  unit_price: number;
  products: {
    name: string;
    image_url: string | null;
    slug: string;
  } | null;
}

export interface AdminOrder extends Omit<Order, 'order_items'> {
  customer_id: string;
  order_items: AdminOrderItem[];
  customers: {
    full_name: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
    city: string | null;
    postal_code: string | null;
  } | null;
}
