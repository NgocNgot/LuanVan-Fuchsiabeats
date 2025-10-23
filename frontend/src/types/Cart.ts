// src/types/Cart.ts

// Định nghĩa cho một sản phẩm cơ bản trong giỏ hàng
export interface ProductInCart {
  _id: string;
  name: string;
  price: number;
  images: string[];
  artist?: {
    name: string;
  };
}

// Định nghĩa cho một item trong giỏ hàng
export interface CartItem {
  _id: string;
  product: ProductInCart;
  quantity: number;
}

// Định nghĩa cho toàn bộ đối tượng giỏ hàng
export interface Cart {
  _id: string;
  customer: string; // customerId
  items: CartItem[];
  createdAt: string;
  updatedAt: string;
}
