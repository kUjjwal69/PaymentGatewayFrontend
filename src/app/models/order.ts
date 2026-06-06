import { OrderItem } from './order-item';
import { PaymentMode } from './payment-mode';

export enum OrderStatus {
  Pending = 1,
  Processing = 2,
  Paid = 3,
  Shipped = 4,
  Delivered = 5,
  Cancelled = 6
}

export interface Order {
  orderId?: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  totalAmount?: number;
  orderStatus?: OrderStatus | string;
  orderDate?: string;
  orderItems: OrderItem[];
  receiptNumber?: string;
  customerId?: number;
  paymentMode?: PaymentMode | string;
}
