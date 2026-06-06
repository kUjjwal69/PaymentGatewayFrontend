import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgIf } from '@angular/common';
import { OrderService } from '../../services/order.service';
import { PaymentService } from '../../services/payment.service';
import { Order } from '../../models/order';
import { RazorpayOrderResponse } from '../../models/razorpay-order-response';
import { environment } from '../../../environments/environment';
import { LoadingSpinnerComponent } from '../../components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-payment-processing',
  standalone: true,
  imports: [NgIf, LoadingSpinnerComponent],
  templateUrl: './payment-processing.component.html',
  styleUrl: './payment-processing.component.css'
})
export class PaymentProcessingComponent implements OnInit {
  order: Order | null = null;
  loading = true;
  processing = false;
  error = '';
  statusMessage = 'Preparing secure payment...';

  private orderId = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private orderService: OrderService,
    private paymentService: PaymentService
  ) {}

  ngOnInit(): void {
    this.orderId = Number(this.route.snapshot.paramMap.get('orderId'));

    if (!this.orderId) {
      this.error = 'Invalid order.';
      this.loading = false;
      return;
    }

    this.orderService.getById(this.orderId).subscribe({
      next: (order) => {
        this.order = order;
        this.loading = false;
        this.startPayment();
      },
      error: () => {
        this.error = 'Order not found.';
        this.loading = false;
      }
    });
  }

  startPayment(): void {
    if (!this.order?.orderId || this.processing) {
      return;
    }

    this.processing = true;
    this.error = '';
    this.statusMessage = 'Creating Razorpay order...';

    this.paymentService.createRazorpayOrder(this.order.orderId).subscribe({
      next: (razorpayOrder) => {
        this.statusMessage = 'Opening payment gateway...';
        this.openRazorpayCheckout(razorpayOrder);
      },
      error: (err) => {
        this.processing = false;
        this.error = err?.error || 'Failed to initialize payment.';
      }
    });
  }

  private openRazorpayCheckout(razorpayOrder: RazorpayOrderResponse): void {
    if (!this.order || typeof window.Razorpay === 'undefined') {
      this.processing = false;
      this.error = 'Payment gateway failed to load. Refresh and try again.';
      return;
    }

    const razorpay = new window.Razorpay({
      key: environment.razorpayKey,
      currency: razorpayOrder.currency,
      name: 'Meridian Store',
      description: `Order ${razorpayOrder.receipt}`,
      order_id: razorpayOrder.razorpayOrderId,
      prefill: {
        name: this.order.customerName,
        email: this.order.customerEmail,
        contact: this.order.customerPhone
      },
      theme: {
        color: '#059669'
      },
      handler: (response) => {
        this.verifyPayment(response.razorpay_order_id, response.razorpay_payment_id, response.razorpay_signature);
      },
      modal: {
        ondismiss: () => {
          this.processing = false;
          this.router.navigate(['/payment-failed'], {
            queryParams: { orderId: this.orderId, reason: 'Payment cancelled' }
          });
        }
      }
    });

    razorpay.on('payment.failed', () => {
      this.processing = false;
      this.router.navigate(['/payment-failed'], {
        queryParams: { orderId: this.orderId, reason: 'Payment failed' }
      });
    });

    razorpay.open();
    this.processing = false;
  }

  private verifyPayment(razorpayOrderId: string, razorpayPaymentId: string, razorpaySignature: string): void {
    this.processing = true;
    this.statusMessage = 'Verifying payment...';

    this.paymentService.verify({
      orderId: this.orderId,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    }).subscribe({
      next: () => {
        this.router.navigate(['/payment-success'], {
          queryParams: {
            orderId: this.orderId,
            paymentId: razorpayPaymentId
          }
        });
      },
      error: () => {
        this.processing = false;
        this.router.navigate(['/payment-failed'], {
          queryParams: { orderId: this.orderId, reason: 'Verification failed' }
        });
      }
    });
  }
}
