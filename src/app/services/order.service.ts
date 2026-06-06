import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Order, OrderStatus } from '../models/order';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly baseUrl = `${environment.apiUrl}/orders`;

  constructor(private http: HttpClient) {}

  create(order: Order): Observable<Order> {
    return this.http.post<Order>(this.baseUrl, order);
  }

  updateStatus(orderId: number, status: OrderStatus): Observable<Order> {
    const params = new HttpParams().set('status', status.toString());
    return this.http.put<Order>(`${this.baseUrl}/${orderId}/status`, null, { params });
  }
}
