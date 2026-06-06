import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-payment-failed',
  standalone: true,
  imports: [NgIf, RouterLink],
  templateUrl: './payment-failed.component.html',
  styleUrl: './payment-failed.component.css'
})
export class PaymentFailedComponent implements OnInit {
  orderId = 0;
  reason = 'Payment could not be completed.';

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.orderId = Number(this.route.snapshot.queryParamMap.get('orderId'));
    this.reason = this.route.snapshot.queryParamMap.get('reason') || this.reason;
  }

  retryPayment(): void {
    if (this.orderId) {
      this.router.navigate(['/payment', this.orderId]);
    }
  }
}
