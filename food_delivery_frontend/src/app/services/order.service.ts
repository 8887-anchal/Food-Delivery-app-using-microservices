import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http'; // 👈 Added HttpHeaders
import { Observable } from 'rxjs';

export interface OrderRequest {
  customerEmail: string;
  items: string;
  totalAmount: number;
}

export interface OrderResponse extends OrderRequest {
  id: number;
  status: string;
  createdAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  // Funneling all traffic straight through the core Gateway API proxy
  private gatewayUrl = 'http://localhost:8000/api/orders';

  constructor(private http: HttpClient) { }

  /**
   * Helper function to grab the JWT token from browser local storage 
   * and append it as a Bearer Authorization header.
   */
  private getAuthHeaders() {
    const token = localStorage.getItem('token');
    return token ? {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${token}`
      })
    } : {};
  }

  // 1. For Regular Customers (Loads only their own orders)
  // Maps to your newly built backend endpoint: GET /api/orders/my-orders
  getMyOrders(): Observable<OrderResponse[]> {
    return this.http.get<OrderResponse[]>(`${this.gatewayUrl}/my-orders`, this.getAuthHeaders());
  }

  // 2. For Administrators (Loads globally tracking records)
  // Maps to: GET /api/orders
  getGlobalOrdersManagement(): Observable<OrderResponse[]> {
    return this.http.get<OrderResponse[]>(this.gatewayUrl, this.getAuthHeaders());
  }

  // Maps to: POST /api/orders
  placeOrder(orderData: OrderRequest): Observable<OrderResponse> {
    return this.http.post<OrderResponse>(this.gatewayUrl, orderData, this.getAuthHeaders());
  }

  // Admin action: updates order status
  // Maps to: PUT /api/orders/{id}/status
  updateStatus(id: number, status: string): Observable<OrderResponse> {
    return this.http.put<OrderResponse>(`${this.gatewayUrl}/${id}/status`, { status }, this.getAuthHeaders());
  }

  // Admin action: checks the order changelog audit trails
  // Maps to: GET /api/orders/{id}/audit
  getAudit(id: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.gatewayUrl}/${id}/audit`, this.getAuthHeaders());
  }
}