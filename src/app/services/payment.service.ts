import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { RazorpayOrderResponse } from '../models/razorpay-order-response';
import { PaymentVerificationRequest } from '../models/payment-verification-request';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private readonly baseUrl = `${environment.apiUrl}/payments`;

  constructor(private http: HttpClient) {}

  createRazorpayOrder(orderId: number): Observable<RazorpayOrderResponse> {
    const params = new HttpParams().set('orderId', orderId.toString());
    return this.http.post<RazorpayOrderResponse>(`${this.baseUrl}/create-order`, null, { params });
  }

  verify(request: PaymentVerificationRequest): Observable<string> {
    return this.http.post(`${this.baseUrl}/verify`, request, { responseType: 'text' });
  }

  processCod(orderId: number): Observable<string> {
    const params = new HttpParams().set('orderId', orderId.toString());
    return this.http.post(`${this.baseUrl}/cod`, null, { params, responseType: 'text' });
  }
}
