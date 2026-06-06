import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CurrencyPipe, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Product } from '../../models/product';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CurrencyPipe, NgIf, RouterLink],
  templateUrl: './product-card.component.html',
  styleUrl: './product-card.component.css'
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;
  @Output() buyNow = new EventEmitter<Product>();

  onBuyNow(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.buyNow.emit(this.product);
  }

  get inStock(): boolean {
    return this.product.stockQuantity > 0;
  }

  get imageUrl(): string {
    return this.product.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80';
  }
}
