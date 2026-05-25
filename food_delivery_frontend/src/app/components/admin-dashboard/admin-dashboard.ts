import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, NotificationEvent, NotificationHealth } from '../../services/admin.service';
import { OrderResponse } from '../../services/order.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-shell">
      <div class="dashboard-header">
        <div>
          <h2>Admin Dashboard</h2>
          <p>Live service health, order tracking, and notification events in one place.</p>
        </div>
      </div>
      <div class="dashboard-summary">
        <div class="summary-card">
          <span class="summary-value">{{ orders.length }}</span>
          <span class="summary-label">Orders</span>
        </div>
        <div class="summary-card">
          <span class="summary-value">₹{{ totalRevenue }}</span>
          <span class="summary-label">Revenue</span>
        </div>
        <div class="summary-card">
          <span class="summary-value">{{ events.length }}</span>
          <span class="summary-label">Events</span>
        </div>
        <div class="summary-card">
          <span class="summary-value">{{ notificationHealth?.status || 'UNKNOWN' }}</span>
          <span class="summary-label">Service Status</span>
        </div>
      </div>
      <div class="admin-grid">
        <section class="panel health-panel">
          <header>
            <h3>Notification Service Health</h3>
            <button (click)="refreshHealth()" [disabled]="loadingHealth">Refresh</button>
          </header>

          <div class="health-status" *ngIf="notificationHealth">
            <div>
              <strong>Service:</strong> {{ notificationHealth.service }}
            </div>
            <div>
              <strong>Status:</strong>
              <span [class.up]="notificationHealth.status === 'UP'" [class.down]="notificationHealth.status !== 'UP'">
                {{ notificationHealth.status }}
              </span>
            </div>
            <div>
              <strong>Uptime:</strong> {{ notificationHealth.uptimeSeconds }}s
            </div>
            <div>
              <strong>Java:</strong> {{ notificationHealth.javaVersion }}
            </div>
            <div>
              <strong>OS:</strong> {{ notificationHealth.os }}
            </div>
          </div>
          <p *ngIf="healthError" class="empty">Unable to fetch health status.</p>
        </section>

        <section class="panel">
          <header>
            <h3>All Orders</h3>
            <button (click)="refreshOrders()" [disabled]="loadingOrders">Refresh</button>
          </header>

          <div class="panel-actions">
            <label>
              Filter status:
              <select [(ngModel)]="orderStatusFilter" (change)="filterOrders()">
                <option value="">All</option>
                <option value="PLACED">PLACED</option>
                <option value="CANCELLED">CANCELLED</option>
                <option value="DELIVERED">DELIVERED</option>
              </select>
            </label>
          </div>

          <ul class="panel-list">
            <li *ngFor="let order of filteredOrders">
              <strong>#{{ order.id }} — {{ order.status }}</strong>
              <div>{{ order.items }}</div>
              <small>{{ order.customerEmail }} · ₹{{ order.totalAmount }}</small>
            </li>
          </ul>
          <p *ngIf="!filteredOrders.length && !loadingOrders" class="empty">No orders found.</p>
        </section>

        <section class="panel">
          <header>
            <h3>Notification Events</h3>
            <button (click)="refreshEvents()" [disabled]="loadingEvents">Refresh</button>
          </header>

          <ul class="panel-list">
            <li *ngFor="let event of events">
              <strong>#{{ event.id }} — {{ event.customerEmail }}</strong>
              <div>{{ event.items }}</div>
              <small>₹{{ event.totalAmount }} · {{ event.status }}</small>
            </li>
          </ul>
          <p *ngIf="!events.length && !loadingEvents" class="empty">No notification events yet.</p>
        </section>
      </div>
    </div>
  `,
  styles: [`
    .admin-shell {
      max-width: 1100px;
      margin: 2rem auto;
      padding: 1rem;
    }
    .dashboard-header {
      margin-bottom: 1.5rem;
    }
    .dashboard-header h2 {
      margin: 0 0 0.5rem;
      font-size: 2rem;
      color: #111827;
    }
    .dashboard-header p {
      margin: 0;
      color: #6b7280;
    }
    .dashboard-summary {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    .summary-card {
      background: white;
      border-radius: 1rem;
      padding: 1.25rem;
      box-shadow: 0 16px 40px rgba(15, 23, 42, 0.06);
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .summary-value {
      font-size: 2rem;
      font-weight: 800;
      color: #1d4ed8;
    }
    .summary-label {
      color: #6b7280;
      font-size: 0.95rem;
    }
    .admin-grid {
      display: grid;
      gap: 1.5rem;
      grid-template-columns: 1fr 1fr;
    }
    .panel {
      background: white;
      border-radius: 1rem;
      padding: 1.5rem;
      box-shadow: 0 16px 40px rgba(0,0,0,0.08);
    }
    .panel header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
      gap: 1rem;
    }
    .panel-actions {
      display: flex;
      justify-content: flex-start;
      margin-bottom: 1rem;
      gap: 1rem;
      flex-wrap: wrap;
    }
    .panel-list {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      gap: 0.85rem;
      max-height: 520px;
      overflow: auto;
    }
    .panel-list li {
      padding: 1rem;
      border-radius: 0.85rem;
      background: #f9f9fb;
      border: 1px solid #e8e8ef;
    }
    .panel-list strong {
      display: block;
      margin-bottom: 0.35rem;
      font-size: 1rem;
    }
    .panel-list small {
      color: #666;
      display: block;
      margin-top: 0.65rem;
    }
    .empty {
      margin: 0;
      padding: 1rem;
      color: #777;
      font-style: italic;
    }
  `]
})
export class AdminDashboardComponent {
  loadingOrders = false;
  loadingEvents = false;
  loadingHealth = false;
  healthError = false;
  notificationHealth: NotificationHealth | null = null;
  orders: OrderResponse[] = [];
  filteredOrders: OrderResponse[] = [];
  events: NotificationEvent[] = [];
  orderStatusFilter = '';

  constructor(private adminService: AdminService) {}

  ngOnInit() {
    this.refreshOrders();
    this.refreshEvents();
    this.refreshHealth();
  }

  refreshOrders() {
    this.loadingOrders = true;
    this.adminService.getOrders().subscribe({
      next: (orders) => {
        this.orders = orders;
        this.filterOrders();
        this.loadingOrders = false;
      },
      error: () => this.loadingOrders = false
    });
  }

  get totalRevenue(): number {
    return this.orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
  }

  refreshHealth() {
    this.loadingHealth = true;
    this.healthError = false;
    this.adminService.getNotificationHealth().subscribe({
      next: (health) => {
        this.notificationHealth = health;
        this.loadingHealth = false;
      },
      error: () => {
        this.notificationHealth = null;
        this.healthError = true;
        this.loadingHealth = false;
      }
    });
  }

  refreshEvents() {
    this.loadingEvents = true;
    this.adminService.getNotificationEvents().subscribe({
      next: (events) => {
        this.events = events;
        this.loadingEvents = false;
      },
      error: () => this.loadingEvents = false
    });
  }

  filterOrders() {
    if (!this.orderStatusFilter) {
      this.filteredOrders = this.orders;
      return;
    }

    this.filteredOrders = this.orders.filter(order => order.status?.toUpperCase() === this.orderStatusFilter);
  }
}
