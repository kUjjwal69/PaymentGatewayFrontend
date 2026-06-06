export enum PaymentStatus {
  Pending = 1,
  Success = 2,
  Failed = 3,
  Refunded = 4
}

export interface Payment {
  paymentId: number;
  orderId: number;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  amount: number;
  paymentStatus: PaymentStatus | string;
  paymentDate: string;
}
