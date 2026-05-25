import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AdminService, NotificationEvent, NotificationHealth } from '../../services/admin.service';
import { OrderResponse, OrderService } from '../../services/order.service';
import { Restaurant } from '../../services/restaurant.service';

interface AdminStats {
  totalOrders: number;
  totalRevenue: number;
  totalRestaurants: number;
  totalUsers: number;
}

@Component({
  selector: 'app-admin-enhanced',
  standalone: true,
  imports: [CommonModule, FormsModule, MatSnackBarModule],
  template: `
    <div class="admin-wrapper">
      <div class="admin-header">
        <h1>🔧 Admin Dashboard</h1>
        <div class="admin-stats-quick">
          <div class="stat-box">
            <span class="stat-number">{{ stats.totalOrders }}</span>
            <span class="stat-label">Total Orders</span>
          </div>
          <div class="stat-box">
            <span class="stat-number">₹{{ stats.totalRevenue }}</span>
            <span class="stat-label">Revenue</span>
          </div>
          <div class="stat-box">
            <span class="stat-number">{{ stats.totalRestaurants }}</span>
            <span class="stat-label">Restaurants</span>
          </div>
          <div class="stat-box">
            <span class="stat-number">{{ stats.totalUsers }}</span>
            <span class="stat-label">Users</span>
          </div>
        </div>
      </div>
      <!-- Snackbars provided by Angular Material -->

      <div class="admin-tabs">
        <button 
          *ngFor="let tab of tabs" 
          [class.active]="activeTab === tab"
          (click)="activeTab = tab"
          class="tab-button">
          {{ tab }}
        </button>
      </div>

      <div class="admin-content">
        <!-- Orders Tab -->
        <div *ngIf="activeTab === 'Orders'" class="tab-panel">
          <div class="panel-header">
            <h2>All Orders</h2>
            <button (click)="refreshOrders()" [disabled]="loadingOrders" class="btn-refresh">
              {{ loadingOrders ? 'Loading...' : '🔄 Refresh' }}
            </button>
          </div>

          <div class="filter-section">
            <select [(ngModel)]="orderStatusFilter" (change)="filterOrders()" class="filter-select">
              <option value="">All Status</option>
              <option value="PLACED">PLACED</option>
              <option value="CONFIRMED">CONFIRMED</option>
              <option value="DELIVERED">DELIVERED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>

          <div class="table-container">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Email</th>
                  <th>Items</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
                  <tbody>
                    <tr *ngFor="let order of filteredOrders" [class.highlight]="selectedOrder?.id === order.id">
                  <td>#{{ order.id }}</td>
                  <td>{{ order.customerEmail }}</td>
                  <td class="truncate">{{ order.items }}</td>
                  <td>₹{{ order.totalAmount }}</td>
                  <td>
                    <span [class]="'badge badge-' + order.status.toLowerCase()">
                      {{ order.status }}
                    </span>
                  </td>
                  <td>
                        <div style="display:flex; gap:8px; align-items:center;">
                          <select [(ngModel)]="inlineSelectedStatus[order.id]" class="filter-select" style="min-width:120px;">
                            <option *ngFor="let s of statuses" [value]="s">{{ s }}</option>
                          </select>
                          <button class="btn-action" (click)="updateOrderStatusInline(order)" [disabled]="updatingIds.has(order.id) || inlineSelectedStatus[order.id] === order.status">
                            {{ updatingIds.has(order.id) ? 'Updating...' : 'Apply' }}
                          </button>
                          <button class="btn-action" (click)="selectOrder(order)">View</button>
                        </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Restaurants Tab -->
        <div *ngIf="activeTab === 'Restaurants'" class="tab-panel">
          <div class="panel-header">
            <h2>Restaurant Management</h2>
            <button class="btn-primary">+ Add Restaurant</button>
          </div>

          <div class="restaurants-grid">
            <div class="restaurant-card" *ngFor="let restaurant of mockRestaurants">
              <div class="restaurant-img">🍕</div>
              <h3>{{ restaurant.name }}</h3>
              <p>{{ restaurant.cuisineType }}</p>
              <div class="card-stats">
                <span>⭐ {{ restaurant.rating }}</span>
                <span>⏱️ {{ restaurant.deliveryTime }}m</span>
              </div>
              <div class="card-actions">
                <button class="btn-edit">Edit</button>
                <button class="btn-delete">Delete</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Users Tab -->
        <div *ngIf="activeTab === 'Users'" class="tab-panel">
          <div class="panel-header">
            <h2>User Management</h2>
            <input type="text" placeholder="Search users..." class="search-input">
          </div>

          <div class="users-list">
            <div class="user-row" *ngFor="let user of mockUsers">
              <div class="user-info">
                <div class="user-avatar">{{ user.name.charAt(0) }}</div>
                <div>
                  <div class="user-name">{{ user.name }}</div>
                  <div class="user-email">{{ user.email }}</div>
                </div>
              </div>
              <div class="user-stats">
                <span>Orders: {{ user.orders }}</span>
                <span>Spent: ₹{{ user.spent }}</span>
              </div>
              <div class="user-actions">
                <button class="btn-small">View</button>
                <button class="btn-small danger">Block</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Service Health Tab -->
        <div *ngIf="activeTab === 'Health'" class="tab-panel">
          <div class="panel-header">
            <h2>Service Health</h2>
            <button (click)="refreshHealth()" [disabled]="loadingHealth" class="btn-refresh">
              {{ loadingHealth ? 'Loading...' : '🔄 Refresh' }}
            </button>
          </div>

          <div *ngIf="notificationHealth" class="health-card">
            <div class="health-item">
              <strong>Service:</strong> <span>{{ notificationHealth.service }}</span>
            </div>
            <div class="health-item">
              <strong>Status:</strong>
              <span [class]="'health-status ' + notificationHealth.status.toLowerCase()">
                {{ notificationHealth.status }}
              </span>
            </div>
            <div class="health-item">
              <strong>Uptime:</strong> <span>{{ notificationHealth.uptimeSeconds }}s</span>
            </div>
            <div class="health-item">
              <strong>Java Version:</strong> <span>{{ notificationHealth.javaVersion }}</span>
            </div>
            <div class="health-item">
              <strong>OS:</strong> <span>{{ notificationHealth.os }}</span>
            </div>
          </div>
        </div>

        <!-- Events Tab -->
        <div *ngIf="activeTab === 'Events'" class="tab-panel">
          <div class="panel-header">
            <h2>Recent Events</h2>
            <button (click)="refreshEvents()" [disabled]="loadingEvents" class="btn-refresh">
              {{ loadingEvents ? 'Loading...' : '🔄 Refresh' }}
            </button>
          </div>

          <div class="events-list">
            <div class="event-item" *ngFor="let event of events.slice(0, 20)">
              <div class="event-time">{{ event.id }}</div>
              <div class="event-content">
                <strong>{{ event.customerEmail }}</strong>
                <p>{{ event.items }}</p>
              </div>
              <div class="event-amount">₹{{ event.totalAmount }}</div>
              <span class="event-badge">{{ event.status }}</span>
            </div>
          </div>
        </div>

        <!-- Audits Tab -->
        <div *ngIf="activeTab === 'Audits'" class="tab-panel">
          <div class="panel-header">
            <h2>Audit Events</h2>
            <div style="display:flex; gap:8px; align-items:center;">
              <input type="number" placeholder="Order ID" [(ngModel)]="auditSearchOrderId" class="filter-select" style="width:120px;" />
              <button class="btn-primary" (click)="refreshAudits(auditSearchOrderId || undefined)">Search</button>
              <button class="btn-refresh" (click)="refreshAudits()">Refresh</button>
            </div>
          </div>
          <div style="max-height:500px; overflow:auto;">
            <table class="data-table">
              <thead>
                <tr><th>ID</th><th>Order</th><th>Type</th><th>Details</th><th>When</th></tr>
              </thead>
              <tbody>
                <tr *ngFor="let a of audits">
                  <td>{{ a.id }}</td>
                  <td>#{{ a.orderId }}</td>
                  <td>{{ a.eventType }}</td>
                  <td class="truncate">{{ a.details }}</td>
                  <td>{{ a.createdAt | date:'short' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Order Detail Modal -->
      <div *ngIf="selectedOrder" class="modal-overlay" (click)="selectedOrder = null">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <h2>Order Details</h2>
          <div class="modal-body">
            <p><strong>Order ID:</strong> #{{ selectedOrder.id }}</p>
            <p><strong>Email:</strong> {{ selectedOrder.customerEmail }}</p>
            <p><strong>Items:</strong> {{ selectedOrder.items }}</p>
            <p><strong>Amount:</strong> ₹{{ selectedOrder.totalAmount }}</p>
            <p><strong>Current Status:</strong> {{ selectedOrder.status }}</p>

            <label style="display:block; margin-top:12px; font-weight:700;">Set Status</label>
            <select [(ngModel)]="selectedStatus" class="filter-select" style="margin-top:8px; width:100%; max-width:260px;">
              <option *ngFor="let s of statuses" [value]="s">{{ s }}</option>
            </select>

            <div style="margin-top:12px; display:flex; gap:8px;">
              <button class="btn-primary" (click)="updateOrderStatus()" [disabled]="!selectedStatus || selectedStatus === selectedOrder.status">Update Status</button>
              <button class="btn-close" (click)="selectedOrder = null">Close</button>
            </div>
            <div *ngIf="auditEvents.length" style="margin-top:14px;">
              <h4 style="margin:8px 0 6px 0;">Audit History</h4>
              <ul style="max-height:180px; overflow:auto; padding-left:16px; margin:0;">
                <li *ngFor="let a of auditEvents">
                  <small>{{ a.createdAt | date:'short' }} — <strong>{{ a.eventType }}</strong>: {{ a.details }}</small>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      <!-- Confirm Modal -->
      <div *ngIf="showConfirmModal" class="modal-overlay" (click)="showConfirmModal = false">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <h3>Confirm Status Change</h3>
          <p *ngIf="confirmOrderId">Change order #{{ confirmOrderId }} status to <strong>{{ confirmNewStatus }}</strong>?</p>
          <div style="display:flex; gap:8px; margin-top:12px;">
            <button class="btn-primary" (click)="confirmInlineChange()">Yes, change</button>
            <button class="btn-close" (click)="showConfirmModal = false">Cancel</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-wrapper {
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
      min-height: 100vh;
      padding: 30px 20px;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }

    .admin-header {
      max-width: 1200px;
      margin: 0 auto 30px;
    }

    .admin-header h1 {
      margin: 0 0 20px 0;
      color: #333;
    }

    .admin-stats-quick {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 15px;
    }

    .stat-box {
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .stat-number {
      font-size: 28px;
      font-weight: bold;
      color: #667eea;
    }

    .stat-label {
      font-size: 12px;
      color: #999;
      margin-top: 5px;
    }

    .admin-tabs {
      max-width: 1200px;
      margin: 0 auto 20px;
      display: flex;
      gap: 10px;
      background: white;
      padding: 10px;
      border-radius: 8px;
      overflow-x: auto;
    }

    .tab-button {
      padding: 10px 20px;
      background: transparent;
      border: none;
      cursor: pointer;
      font-weight: 600;
      color: #666;
      border-bottom: 3px solid transparent;
      transition: all 0.3s ease;
    }

    .tab-button.active {
      color: #667eea;
      border-bottom-color: #667eea;
    }

    .admin-content {
      max-width: 1200px;
      margin: 0 auto;
    }

    .tab-panel {
      background: white;
      border-radius: 8px;
      padding: 25px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }

    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .panel-header h2 {
      margin: 0;
    }

    .btn-primary,
    .btn-refresh {
      padding: 10px 20px;
      background: #667eea;
      color: white;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.3s ease;
    }

    .btn-refresh:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .filter-section {
      margin-bottom: 20px;
    }

    .filter-select {
      padding: 10px 15px;
      border: 1px solid #ddd;
      border-radius: 5px;
      font-size: 14px;
    }

    .table-container {
      overflow-x: auto;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20px;
    }

    .data-table thead {
      background: #f9f9f9;
    }

    .data-table th,
    .data-table td {
      padding: 12px;
      text-align: left;
      border-bottom: 1px solid #eee;
    }

    .data-table th {
      font-weight: 600;
      color: #333;
    }

    .truncate {
      max-width: 200px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 15px;
      font-size: 12px;
      font-weight: 600;
    }

    .badge-placed {
      background: #fff3cd;
      color: #856404;
    }

    .badge-delivered {
      background: #d4edda;
      color: #155724;
    }

    .badge-cancelled {
      background: #f8d7da;
      color: #721c24;
    }

    .btn-action {
      padding: 6px 12px;
      background: #667eea;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 12px;
    }

    .restaurants-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 20px;
    }

    .restaurant-card {
      background: #f9f9f9;
      border: 1px solid #eee;
      border-radius: 8px;
      padding: 20px;
      text-align: center;
    }

    .restaurant-img {
      font-size: 48px;
      margin-bottom: 10px;
    }

    .restaurant-card h3 {
      margin: 10px 0;
    }

    .card-stats {
      display: flex;
      justify-content: space-around;
      margin: 10px 0;
      font-size: 14px;
    }

    .card-actions {
      display: flex;
      gap: 10px;
      justify-content: center;
      margin-top: 15px;
    }

    .btn-edit,
    .btn-delete,
    .btn-small {
      padding: 8px 12px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 12px;
      font-weight: 600;
    }

    .btn-edit {
      background: #667eea;
      color: white;
    }

    .btn-delete {
      background: #ff6b7a;
      color: white;
    }

    .btn-small {
      background: #667eea;
      color: white;
    }

    .btn-small.danger {
      background: #ff6b7a;
    }

    .users-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .user-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 15px;
      background: #f9f9f9;
      border-radius: 8px;
      gap: 20px;
    }

    .user-info {
      display: flex;
      gap: 15px;
      align-items: center;
      flex: 1;
    }

    .user-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: #667eea;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
    }

    .user-name {
      font-weight: 600;
    }

    .user-email {
      font-size: 12px;
      color: #999;
    }

    .user-stats {
      display: flex;
      gap: 20px;
      flex: 1;
    }

    .user-stats span {
      font-size: 13px;
    }

    .user-actions {
      display: flex;
      gap: 10px;
    }

    .search-input {
      padding: 10px 15px;
      border: 1px solid #ddd;
      border-radius: 5px;
      width: 300px;
    }

    .health-card {
      background: #f9f9f9;
      border-radius: 8px;
      padding: 20px;
    }

    .health-item {
      display: flex;
      padding: 10px 0;
      border-bottom: 1px solid #eee;
    }

    .health-item strong {
      flex: 0 0 200px;
      color: #333;
    }

    .health-status {
      padding: 4px 12px;
      border-radius: 4px;
      font-weight: 600;
    }

    .health-status.up {
      background: #d4edda;
      color: #155724;
    }

    .health-status.down {
      background: #f8d7da;
      color: #721c24;
    }

    .events-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-height: 600px;
      overflow-y: auto;
    }

    .event-item {
      display: flex;
      gap: 15px;
      padding: 12px;
      background: #f9f9f9;
      border-left: 4px solid #667eea;
      border-radius: 4px;
      align-items: center;
    }

    .event-time {
      font-weight: 600;
      color: #999;
      flex: 0 0 50px;
    }

    .event-content {
      flex: 1;
    }

    .event-content strong {
      display: block;
      color: #333;
    }

    .event-content p {
      margin: 4px 0;
      font-size: 12px;
      color: #666;
    }

    .event-amount {
      font-weight: 600;
      color: #667eea;
    }

    .event-badge {
      padding: 4px 10px;
      background: #e8eaf6;
      color: #3f51b5;
      border-radius: 10px;
      font-size: 12px;
      font-weight: 600;
    }

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
    }

    .modal-content {
      background: white;
      border-radius: 8px;
      padding: 25px;
      max-width: 400px;
      width: 90%;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
    }

    .modal-body {
      margin: 20px 0;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .modal-body p {
      margin: 0;
      font-size: 14px;
    }

    /* Snackbars handled by Angular Material */

    .btn-close {
      width: 100%;
      padding: 10px;
      background: #667eea;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-weight: 600;
    }

    @media (max-width: 768px) {
      .admin-stats-quick {
        grid-template-columns: repeat(2, 1fr);
      }

      .user-row {
        flex-direction: column;
        align-items: flex-start;
      }

      .search-input {
        width: 100%;
      }
    }
  `]
})
export class AdminEnhancedComponent implements OnInit {
  tabs = ['Orders', 'Restaurants', 'Users', 'Health', 'Events', 'Audits'];
  activeTab = 'Orders';
  stats: AdminStats = {
    totalOrders: 0,
    totalRevenue: 0,
    totalRestaurants: 0,
    totalUsers: 0
  };

  orders: OrderResponse[] = [];
  filteredOrders: OrderResponse[] = [];
  events: NotificationEvent[] = [];
  notificationHealth: NotificationHealth | null = null;
  selectedOrder: OrderResponse | null = null;
  auditEvents: any[] = [];
  audits: any[] = [];
  auditSearchOrderId: number | null = null;
  orderStatusFilter = '';
  loadingOrders = false;
  loadingEvents = false;
  loadingHealth = false;
  // inline status selection per-order
  inlineSelectedStatus: { [key: number]: string } = {};
  updatingIds: Set<number> = new Set();
  // replaced by Material snackbar
  // confirm modal state
  showConfirmModal = false;
  confirmOrderId: number | null = null;
  confirmNewStatus: string | null = null;
  // last update for undo
  lastUpdate: { id: number; prevStatus: string; timeoutId?: any } | null = null;

  mockRestaurants: Restaurant[] = [
    { id: 1, name: 'Pizza Palace', cuisineType: 'Italian', rating: 4.5, deliveryTime: 30, minOrderValue: 299, description: '' },
    { id: 2, name: 'Burger Barn', cuisineType: 'American', rating: 4.2, deliveryTime: 25, minOrderValue: 199, description: '' },
    { id: 3, name: 'Sushi Express', cuisineType: 'Japanese', rating: 4.7, deliveryTime: 35, minOrderValue: 449, description: '' }
  ];

  mockUsers = [
    { name: 'Anchal Kumar', email: 'anchal@example.com', orders: 12, spent: 2500 },
    { name: 'Priya Singh', email: 'priya@example.com', orders: 8, spent: 1800 },
    { name: 'Rahul Patel', email: 'rahul@example.com', orders: 15, spent: 3200 }
  ];

  // Available statuses for admin to set
  statuses = ['PLACED', 'CONFIRMED', 'DELIVERED', 'CANCELLED'];
  selectedStatus: string = '';

  constructor(private adminService: AdminService, private orderService: OrderService, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.loadStats();
    this.refreshOrders();
    this.refreshEvents();
  }

  refreshAudits(orderId?: number): void {
    this.adminService.getAudits(orderId || undefined).subscribe({
      next: (a) => this.audits = a || [],
      error: (err) => { console.error('Failed to load audits', err); this.audits = []; }
    });
  }

  loadStats(): void {
    this.stats = {
      totalOrders: 145,
      totalRevenue: 32450,
      totalRestaurants: 28,
      totalUsers: 350
    };
  }

  refreshOrders(): void {
    this.loadingOrders = true;
    this.adminService.getOrders().subscribe({
      next: (orders) => {
        this.orders = orders;
        // initialize inline selection map
        for (const o of orders) {
          this.inlineSelectedStatus[o.id] = o.status;
        }
        this.filterOrders();
        this.loadingOrders = false;
      },
      error: () => this.loadingOrders = false
    });
  }

  filterOrders(): void {
    this.filteredOrders = this.orderStatusFilter
      ? this.orders.filter(o => o.status === this.orderStatusFilter)
      : this.orders;
  }

  refreshEvents(): void {
    this.loadingEvents = true;
    this.adminService.getNotificationEvents().subscribe({
      next: (events) => {
        this.events = events;
        this.loadingEvents = false;
      },
      error: () => this.loadingEvents = false
    });
  }

  refreshHealth(): void {
    this.loadingHealth = true;
    this.adminService.getNotificationHealth().subscribe({
      next: (health) => {
        this.notificationHealth = health;
        this.loadingHealth = false;
      },
      error: () => this.loadingHealth = false
    });
  }

  selectOrder(order: OrderResponse): void {
    this.selectedOrder = order;
    this.selectedStatus = order.status;
    // fetch audit entries for this order
    this.orderService.getAudit(order.id).subscribe({
      next: (events) => this.auditEvents = events || [],
      error: (err) => { console.error('Failed to load audits', err); this.auditEvents = []; }
    });
  }

  openSnack(message: string, action: string | undefined = undefined, duration = 3500) {
    const snack = this.snackBar.open(message, action ?? undefined, { duration });
    if (action === 'Undo') {
      snack.onAction().subscribe(() => this.undoLastUpdate());
    }
  }

  // Inline update with confirmation + optimistic UI
  // start confirmation flow for inline update
  updateOrderStatusInline(order: OrderResponse): void {
    const newStatus = this.inlineSelectedStatus[order.id];
    if (!newStatus || newStatus === order.status) return;
    this.confirmOrderId = order.id;
    this.confirmNewStatus = newStatus;
    this.showConfirmModal = true;
  }

  // called when user confirms in-app modal
  confirmInlineChange(): void {
    if (!this.confirmOrderId || !this.confirmNewStatus) return;
    const id = this.confirmOrderId;
    const newStatus = this.confirmNewStatus;
    const order = this.orders.find(o => o.id === id);
    if (!order) return;

    const prevStatus = order.status;
    // optimistic update
    order.status = newStatus;
    this.updatingIds.add(id);
    this.showConfirmModal = false;
    this.confirmOrderId = null;
    this.confirmNewStatus = null;

    this.openSnack(`Updating order #${id}...`, undefined, 2000);

    this.orderService.updateStatus(id, newStatus).subscribe({
      next: (updated) => {
        const idx = this.orders.findIndex(o => o.id === updated.id);
        if (idx > -1) this.orders[idx] = updated;
        this.filterOrders();
        this.updatingIds.delete(id);
        // set lastUpdate with timeout for undo
        if (this.lastUpdate && this.lastUpdate.timeoutId) clearTimeout(this.lastUpdate.timeoutId);
        const timeoutId = setTimeout(() => { this.lastUpdate = null; }, 8000);
        this.lastUpdate = { id, prevStatus, timeoutId };
        this.openSnack(`Order #${id} updated to ${updated.status}`, 'Undo', 8000);
      },
      error: (err) => {
        // revert
        order.status = prevStatus;
        this.updatingIds.delete(id);
        this.openSnack(`Failed to update order #${id}`, undefined, 4000);
        console.error('confirmInlineChange error', err);
      }
    });
  }

  // Undo the last update if available
  undoLastUpdate(): void {
    if (!this.lastUpdate) return;
    const { id, prevStatus, timeoutId } = this.lastUpdate;
    if (timeoutId) clearTimeout(timeoutId);
    this.openSnack(`Reverting order #${id}...`, undefined, 2000);
    this.orderService.updateStatus(id, prevStatus).subscribe({
      next: (updated) => {
        const idx = this.orders.findIndex(o => o.id === updated.id);
        if (idx > -1) this.orders[idx] = updated;
        this.filterOrders();
        this.openSnack(`Reverted order #${id} to ${updated.status}`, undefined, 4000);
        this.lastUpdate = null;
      },
      error: (err) => {
        this.openSnack(`Failed to revert order #${id}`, undefined, 4000);
        console.error('undoLastUpdate error', err);
      }
    });
  }

  // Update order status via gateway using OrderService
  updateOrderStatus(): void {
    if (!this.selectedOrder) return;
    const id = this.selectedOrder.id;
    const status = this.selectedStatus || this.selectedOrder.status;
    if (!status) return;
    this.orderService.updateStatus(id, status).subscribe({
      next: (updated) => {
        // refresh local list and selected order
        const idx = this.orders.findIndex(o => o.id === id);
        if (idx > -1) {
          this.orders[idx] = updated;
        }
        this.selectedOrder = updated;
        this.filterOrders();
      },
      error: (err) => {
        console.error('Failed to update order status', err);
      }
    });
  }
}
