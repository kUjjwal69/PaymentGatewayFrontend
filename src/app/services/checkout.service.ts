import { Injectable } from '@angular/core';
import { Product } from '../models/product';

@Injectable({ providedIn: 'root' })
export class CheckoutService {
  private selectedProduct: Product | null = null;
  private quantity = 1;

  setSelection(product: Product, quantity = 1): void {
    this.selectedProduct = product;
    this.quantity = quantity;
  }

  getSelection(): { product: Product; quantity: number } | null {
    if (!this.selectedProduct) {
      return null;
    }
    return { product: this.selectedProduct, quantity: this.quantity };
  }

  clear(): void {
    this.selectedProduct = null;
    this.quantity = 1;
  }
}
