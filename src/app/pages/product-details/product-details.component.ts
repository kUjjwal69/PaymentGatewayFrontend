import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CurrencyPipe, NgIf } from '@angular/common';
import { ProductService } from '../../services/product.service';
import { CheckoutService } from '../../services/checkout.service';
import { Product } from '../../models/product';
import { LoadingSpinnerComponent } from '../../components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [NgIf, CurrencyPipe, RouterLink, LoadingSpinnerComponent],
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.css'
})
export class ProductDetailsComponent implements OnInit {
  product: Product | null = null;
  loading = true;
  error = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private checkoutService: CheckoutService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!id) {
      this.error = 'Invalid product.';
      this.loading = false;
      return;
    }

    this.productService.getById(id).subscribe({
      next: (product) => {
        this.product = product;
        this.loading = false;
      },
      error: () => {
        this.error = 'Product not found.';
        this.loading = false;
      }
    });
  }

  get inStock(): boolean {
    return !!this.product && this.product.stockQuantity > 0;
  }

  get imageUrl(): string {
    return this.product?.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80';
  }

  buyNow(): void {
    if (!this.product) {
      return;
    }

    this.checkoutService.setSelection(this.product);
    this.router.navigate(['/checkout'], { queryParams: { productId: this.product.productId } });
  }
}
