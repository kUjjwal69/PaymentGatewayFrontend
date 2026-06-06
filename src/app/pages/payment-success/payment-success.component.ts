import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe, NgIf } from '@angular/common';
import { OrderService } from '../../services/order.service';
import { Order } from '../../models/order';
import { LoadingSpinnerComponent } from '../../components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-payment-success',
  standalone: true,
  imports: [NgIf, CurrencyPipe, DatePipe, RouterLink, LoadingSpinnerComponent],
  templateUrl: './payment-success.component.html',
  styleUrl: './payment-success.component.css'
})
export class PaymentSuccessComponent implements OnInit {
  order: Order | null = null;
  paymentId = '';
  loading = true;
  error = '';

  constructor(
    private route: ActivatedRoute,
    private orderService: OrderService
  ) {}

  ngOnInit(): void {
    const orderId = Number(this.route.snapshot.queryParamMap.get('orderId'));
    this.paymentId = this.route.snapshot.queryParamMap.get('paymentId') || '';

    if (!orderId) {
      this.error = 'Missing order information.';
      this.loading = false;
      return;
    }

    this.orderService.getById(orderId).subscribe({
      next: (order) => {
        this.order = order;
        this.loading = false;
      },
      error: () => {
        this.error = 'Unable to load order details.';
        this.loading = false;
      }
    });
  }
}
