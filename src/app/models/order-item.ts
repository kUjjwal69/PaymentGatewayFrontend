export interface OrderItem {
  orderItemId?: number;
  orderId?: number;
  productId: number;
  quantity: number;
  unitPrice: number;
  product?: {
    name: string;
    imageUrl: string;
  };
}
