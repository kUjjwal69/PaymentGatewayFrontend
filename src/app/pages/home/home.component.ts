import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CurrencyPipe, NgFor, NgIf } from '@angular/common';
import { ProductService } from '../../services/product.service';
import { OrderService } from '../../services/order.service';
import { PaymentService } from '../../services/payment.service';
import { Product } from '../../models/product';
import { Order, OrderStatus } from '../../models/order';
import { PaymentMode } from '../../models/payment-mode';
import { RazorpayOrderResponse } from '../../models/razorpay-order-response';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [ReactiveFormsModule, NgFor, NgIf, CurrencyPipe],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  products: Product[] = [];
  loading = true;
  error = '';
  successMessage = '';
  processingProductId: number | null = null;

  readonly PaymentMode = PaymentMode;

  readonly orderForm = this.fb.group({
    customerName: ['', [Validators.required, Validators.maxLength(100)]],
    customerEmail: ['', [Validators.required, Validators.email]],
    customerPhone: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]],
    paymentMode: [PaymentMode.COD, Validators.required]
  });

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private orderService: OrderService,
    private paymentService: PaymentService
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;
    this.error = '';

    this.productService.getAll().subscribe({
      next: (products) => {
        this.products = products;
        this.loading = false;
      },
      error: () => {
        this.error = 'Could not load products. Make sure the backend API is running.';
        this.loading = false;
      }
    });
  }

  buyNow(product: Product): void {
    if (product.stockQuantity <= 0) {
      return;
    }

    if (this.orderForm.invalid) {
      this.orderForm.markAllAsTouched();
      this.error = 'Please fill all customer details before buying.';
      return;
    }

    const formValue = this.orderForm.getRawValue();
    const paymentMode = formValue.paymentMode as PaymentMode;

    const order: Order = {
      customerName: formValue.customerName!,
      customerEmail: formValue.customerEmail!,
      customerPhone: formValue.customerPhone!,
      paymentMode,
      customerId: 0,
      orderItems: [
        {
          productId: product.productId,
          quantity: 1,
          unitPrice: product.price
        }
      ]
    };

    this.processingProductId = product.productId;
    this.error = '';
    this.successMessage = '';

    this.orderService.create(order).subscribe({
      next: (createdOrder) => {
        if (paymentMode === PaymentMode.COD) {
          this.completeCod(createdOrder, product);
        } else {
          this.startRazorpay(createdOrder, product);
        }
      },
      error: () => {
        this.processingProductId = null;
        this.error = 'Failed to create order.';
      }
    });
  }

  private completeCod(order: Order, product: Product): void {
    const orderId = order.orderId!;

    this.paymentService.processCod(orderId).subscribe({
      next: () => {
        this.showSuccess(product, PaymentMode.COD);
      },
      error: () => {
        this.orderService.updateStatus(orderId, OrderStatus.Paid).subscribe({
          next: () => this.showSuccess(product, PaymentMode.COD),
          error: () => {
            this.processingProductId = null;
            this.error = 'COD order created but payment could not be completed.';
          }
        });
      }
    });
  }

  private startRazorpay(order: Order, product: Product): void {
    const orderId = order.orderId!;

    this.paymentService.createRazorpayOrder(orderId).subscribe({
      next: (razorpayOrder) => this.openRazorpayCheckout(order, product, razorpayOrder),
      error: () => {
        this.processingProductId = null;
        this.error = 'Failed to start Razorpay payment.';
      }
    });
  }

  private openRazorpayCheckout(order: Order, product: Product, razorpayOrder: RazorpayOrderResponse): void {
    if (typeof window.Razorpay === 'undefined') {
      this.processingProductId = null;
      this.error = 'Razorpay script failed to load.';
      return;
    }

    const razorpay = new window.Razorpay({
      key: environment.razorpayKey,
      currency: razorpayOrder.currency,
      name: 'Product Store',
      description: product.name,
      order_id: razorpayOrder.razorpayOrderId,
      prefill: {
        name: order.customerName,
        email: order.customerEmail,
        contact: order.customerPhone
      },
      handler: (response) => {
        this.paymentService.verify({
          orderId: order.orderId!,
          razorpayOrderId: response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature
        }).subscribe({
          next: () => this.showSuccess(product, PaymentMode.Razorpay),
          error: () => {
            this.processingProductId = null;
            this.error = 'Payment verification failed.';
          }
        });
      },
      modal: {
        ondismiss: () => {
          this.processingProductId = null;
          this.error = 'Payment cancelled.';
        }
      }
    });

    razorpay.on('payment.failed', () => {
      this.processingProductId = null;
      this.error = 'Payment failed.';
    });

    razorpay.open();
    this.processingProductId = null;
  }

  private showSuccess(product: Product, mode: PaymentMode): void {
    this.processingProductId = null;
    this.error = '';
    this.successMessage = `"${product.name}" purchased successfully via ${mode}.`;
    this.loadProducts();
  }

  isProcessing(productId: number): boolean {
    return this.processingProductId === productId;
  }
}
