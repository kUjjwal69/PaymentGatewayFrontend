import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CurrencyPipe, NgIf } from '@angular/common';
import { ProductService } from '../../services/product.service';
import { OrderService } from '../../services/order.service';
import { CheckoutService } from '../../services/checkout.service';
import { Product } from '../../models/product';
import { Order, OrderStatus } from '../../models/order';
import { LoadingSpinnerComponent } from '../../components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf, CurrencyPipe, RouterLink, LoadingSpinnerComponent],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css'
})
export class CheckoutComponent implements OnInit {
  product: Product | null = null;
  quantity = 1;
  loading = true;
  submitting = false;
  error = '';

  readonly checkoutForm = this.fb.group({
    customerName: ['', [Validators.required, Validators.maxLength(100)]],
    customerEmail: ['', [Validators.required, Validators.email, Validators.maxLength(200)]],
    customerPhone: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/), Validators.maxLength(20)]]
  });

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private orderService: OrderService,
    private checkoutService: CheckoutService
  ) {}

  ngOnInit(): void {
    const selection = this.checkoutService.getSelection();
    const productId = Number(this.route.snapshot.queryParamMap.get('productId'));

    if (selection) {
      this.product = selection.product;
      this.quantity = selection.quantity;
      this.loading = false;
      return;
    }

    if (productId) {
      this.productService.getById(productId).subscribe({
        next: (product) => {
          this.product = product;
          this.checkoutService.setSelection(product, this.quantity);
          this.loading = false;
        },
        error: () => {
          this.error = 'Unable to load product for checkout.';
          this.loading = false;
        }
      });
      return;
    }

    this.error = 'No product selected for checkout.';
    this.loading = false;
  }

  get totalAmount(): number {
    return (this.product?.price || 0) * this.quantity;
  }

  get imageUrl(): string {
    return this.product?.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80';
  }

  placeOrder(): void {
    if (!this.product || this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      return;
    }

    const formValue = this.checkoutForm.getRawValue();
    const order: Order = {
      customerName: formValue.customerName!,
      customerEmail: formValue.customerEmail!,
      customerPhone: formValue.customerPhone!,
      orderStatus: OrderStatus.Pending,
      customerId: 0,
      orderItems: [
        {
          productId: this.product.productId,
          quantity: this.quantity,
          unitPrice: this.product.price
        }
      ]
    };

    this.submitting = true;
    this.error = '';

    this.orderService.create(order).subscribe({
      next: (createdOrder) => {
        this.submitting = false;
        this.checkoutService.clear();
        this.router.navigate(['/payment', createdOrder.orderId]);
      },
      error: (err) => {
        this.submitting = false;
        this.error = err?.error?.title || err?.error || 'Failed to create order. Please try again.';
      }
    });
  }
}
