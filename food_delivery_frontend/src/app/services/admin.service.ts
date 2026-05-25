import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { OrderResponse } from './order.service';

export interface NotificationEvent {
  id: number;
  customerEmail: string;
  items: string;
  totalAmount: number;
  status: string;
}

export interface NotificationHealth {
  service: string;
  status: string;
  uptimeSeconds: number;
  javaVersion: string;
  os: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private gatewayUrl = 'http://localhost:8000/api/admin';

  constructor(private http: HttpClient) {}

  getOrders(): Observable<OrderResponse[]> {
    return this.http.get<OrderResponse[]>(`${this.gatewayUrl}/orders`);
  }

  getNotificationEvents(): Observable<NotificationEvent[]> {
    return this.http.get<NotificationEvent[]>(`${this.gatewayUrl}/notifications/events`);
  }

  getNotificationEvent(id: number): Observable<NotificationEvent> {
    return this.http.get<NotificationEvent>(`${this.gatewayUrl}/notifications/events/${id}`);
  }

  getNotificationHealth(): Observable<NotificationHealth> {
    return this.http.get<NotificationHealth>(`${this.gatewayUrl}/notifications/status`);
  }

  getAudits(orderId?: number): Observable<any[]> {
    const q = orderId ? `?orderId=${orderId}` : '';
    return this.http.get<any[]>(`${this.gatewayUrl}/audits${q}`);
  }
}
