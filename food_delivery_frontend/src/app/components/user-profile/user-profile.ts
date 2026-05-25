import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UserService, User, UserProfile } from '../../services/user.service';
import { OrderService, OrderResponse } from '../../services/order.service';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="profile-wrapper">
      <div class="profile-header">
        <h1>👤 My Profile</h1>
        <button class="btn-logout" (click)="logout()">Logout</button>
      </div>

      <div class="profile-container">
        <!-- Profile Card -->
        <div class="profile-card">
          <div class="profile-section">
            <h2>Personal Information</h2>
            <div *ngIf="!editMode" class="profile-view">
              <div class="profile-item">
                <label>Name:</label>
                <span>{{ currentUser?.name || 'N/A' }}</span>
              </div>
              <div class="profile-item">
                <label>Email:</label>
                <span>{{ currentUser?.email || 'N/A' }}</span>
              </div>
              <div class="profile-item">
                <label>Phone:</label>
                <span>{{ currentUser?.phone || 'N/A' }}</span>
              </div>
              <div class="profile-item">
                <label>Addresses:</label>
                <span>
                  <ng-container *ngIf="currentUser?.addresses?.length; else singleAddress">
                    <div *ngFor="let address of currentUser?.addresses; let i = index">
                      {{ i + 1 }}. {{ address || 'N/A' }}
                    </div>
                  </ng-container>
                  <ng-template #singleAddress>
                    {{ currentUser?.address || 'N/A' }}
                  </ng-template>
                </span>
              </div>
              <button class="btn-edit" (click)="toggleEditMode()">✏️ Edit Profile</button>
            </div>

            <form *ngIf="editMode" class="profile-form" (ngSubmit)="saveProfile()">
              <div class="form-group">
                <label>Name</label>
                <input type="text" [(ngModel)]="editData.name" name="name" class="form-input" required>
              </div>
              <div class="form-group">
                <label>Phone</label>
                <input type="tel" [(ngModel)]="editData.phone" name="phone" class="form-input" required>
              </div>
              <div class="form-group">
                <label>Saved Addresses</label>
                <div class="address-list">
                  <div *ngFor="let address of editData.addresses; let i = index" class="address-item">
                    <input
                      type="text"
                      [(ngModel)]="editData.addresses[i]"
                      name="address{{i}}"
                      class="form-input"
                      placeholder="Enter address"
                      required
                    />
                    <button type="button" class="btn-remove" (click)="removeAddress(i)">Remove</button>
                  </div>
                  <button type="button" class="btn-add" (click)="addAddress()">+ Add Address</button>
                </div>
              </div>
              <div class="button-group">
                <button type="submit" class="btn-save">💾 Save Changes</button>
                <button type="button" class="btn-cancel" (click)="toggleEditMode()">Cancel</button>
              </div>
              <p class="form-status" *ngIf="saveMessage" [class.error]="saveError">{{ saveMessage }}</p>
            </form>
          </div>

          <!-- Stats -->
          <div class="stats-section">
            <h2>Your Stats</h2>
            <div class="stats-grid">
              <div class="stat-card">
                <div class="stat-value">{{ totalOrders }}</div>
                <div class="stat-label">Total Orders</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">₹{{ totalSpent }}</div>
                <div class="stat-label">Total Spent</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">{{ latestOrderDate ? (latestOrderDate | date:'short') : 'N/A' }}</div>
                <div class="stat-label">Last Order</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">{{ loyaltyLabel }}</div>
                <div class="stat-label">Loyalty Level</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">{{ userProfile?.joinDate ? (userProfile!.joinDate | date:'short') : 'N/A' }}</div>
                <div class="stat-label">Member Since</div>
              </div>
            </div>
          </div>

          <div class="favorites-section">
            <h2>Favorite Restaurants</h2>
            <div class="favorite-list">
              <span class="favorite-chip" *ngFor="let restaurant of favoriteRestaurants">{{ restaurant }}</span>
            </div>
          </div>
        </div>

        <!-- Recent Orders -->
        <div class="recent-orders-card">
          <h2>Recent Orders</h2>
          <p class="section-note">Important: recent orders are shown by placed date, and the email is already tied to your signed-in account.</p>
          <div *ngIf="!loadingOrders && orders.length > 0" class="orders-list">
            <div *ngFor="let order of orders.slice(0, 5)" class="order-item">
              <div class="order-header">
                <span class="order-id">#{{ order.id }}</span>
                <span [class]="'status ' + order.status.toLowerCase()">{{ order.status }}</span>
              </div>
              <div class="order-details">
                <p>{{ order.items }}</p>
                <small>Placed {{ order.createdAt ? (order.createdAt | date:'medium') : 'unknown date' }}</small>
              </div>
              <div class="order-amount">₹{{ order.totalAmount }}</div>
            </div>
          </div>
          <div *ngIf="!loadingOrders && orders.length === 0" class="empty-state">
            <p>No orders yet. <a routerLink="/restaurants">Start ordering</a></p>
          </div>
          <div *ngIf="loadingOrders" class="loading">Loading orders...</div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .profile-wrapper {
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
      min-height: 100vh;
      padding: 30px 20px;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }

    .profile-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      max-width: 1000px;
      margin: 0 auto 30px;
    }

    .profile-header h1 {
      margin: 0;
      color: #333;
    }

    .btn-logout {
      padding: 10px 20px;
      background-color: #ff6b7a;
      color: white;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.3s ease;
    }

    .btn-logout:hover {
      background-color: #ff4757;
    }

    .profile-container {
      max-width: 1000px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 30px;
    }

    .profile-card,
    .recent-orders-card {
      background: white;
      border-radius: 10px;
      padding: 25px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }

    .profile-section,
    .stats-section {
      margin-bottom: 25px;
    }

    .profile-section h2,
    .stats-section h2,
    .recent-orders-card h2 {
      margin-top: 0;
      margin-bottom: 20px;
      color: #333;
    }

    .profile-view {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }

    .profile-item {
      display: grid;
      grid-template-columns: 120px 1fr;
      gap: 15px;
      padding-bottom: 12px;
      border-bottom: 1px solid #f0f0f0;
    }

    .profile-item label {
      font-weight: 600;
      color: #666;
    }

    .profile-item span {
      color: #333;
    }

    .btn-edit {
      padding: 10px 15px;
      background-color: #667eea;
      color: white;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-weight: 600;
      margin-top: 10px;
      transition: all 0.3s ease;
    }

    .btn-edit:hover {
      background-color: #5568d3;
    }

    .profile-form {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .form-group label {
      font-weight: 600;
      color: #333;
    }

    .form-input {
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 5px;
      font-size: 14px;
      font-family: inherit;
    }

    .form-input:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 5px rgba(102, 126, 234, 0.1);
    }

    .address-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .address-item {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 10px;
      align-items: center;
    }

    .btn-add,
    .btn-remove {
      padding: 10px 14px;
      border: none;
      border-radius: 8px;
      color: white;
      cursor: pointer;
      font-weight: 600;
      transition: background-color 0.2s ease;
    }

    .btn-add {
      background-color: #3b82f6;
      margin-top: 10px;
      width: fit-content;
    }

    .btn-add:hover {
      background-color: #2563eb;
    }

    .btn-remove {
      background-color: #ef4444;
    }

    .btn-remove:hover {
      background-color: #dc2626;
    }

    .button-group {
      display: flex;
      gap: 10px;
    }

    .btn-save,
    .btn-cancel {
      padding: 10px 15px;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.3s ease;
    }

    .btn-save {
      background-color: #51cf66;
      color: white;
      flex: 1;
    }

    .btn-save:hover {
      background-color: #40c057;
    }

    .btn-cancel {
      background-color: #f0f0f0;
      color: #333;
      flex: 1;
    }

    .form-status {
      margin-top: 0.75rem;
      font-size: 0.95rem;
      color: #1f2937;
      text-align: center;
    }

    .form-status.error {
      color: #b91c1c;
    }

    .btn-cancel:hover {
      background-color: #e0e0e0;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 15px;
    }
    .favorites-section {
      margin-top: 20px;
    }
    .favorite-list {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .favorite-chip {
      padding: 10px 14px;
      background: #eef2ff;
      color: #1d4ed8;
      border-radius: 999px;
      font-weight: 700;
      font-size: 13px;
    }

    .stat-card {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 20px;
      border-radius: 8px;
      text-align: center;
    }

    .stat-value {
      font-size: 24px;
      font-weight: bold;
      margin-bottom: 8px;
    }

    .stat-label {
      font-size: 12px;
      opacity: 0.9;
    }

    .orders-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-height: 400px;
      overflow-y: auto;
    }

    .order-item {
      padding: 12px;
      background: #f9f9f9;
      border-radius: 8px;
      border-left: 4px solid #667eea;
    }

    .order-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .order-id {
      font-weight: 600;
      color: #333;
    }

    .status {
      padding: 4px 10px;
      border-radius: 15px;
      font-size: 12px;
      font-weight: 600;
    }

    .status.placed {
      background: #fff3cd;
      color: #856404;
    }

    .status.delivered {
      background: #d4edda;
      color: #155724;
    }

    .status.cancelled {
      background: #f8d7da;
      color: #721c24;
    }

    .order-details {
      margin-bottom: 8px;
    }

    .order-details p {
      margin: 0 0 4px 0;
      color: #666;
      font-size: 13px;
    }

    .order-details small {
      color: #999;
    }

    .order-amount {
      font-weight: 600;
      color: #667eea;
    }

    .section-note {
      margin: 0 0 16px;
      color: #444;
      font-size: 0.95rem;
      background: #f8fafc;
      border-left: 4px solid #667eea;
      padding: 12px 14px;
      border-radius: 8px;
    }

    .empty-state {
      text-align: center;
      padding: 30px;
      color: #666;
    }

    .empty-state a {
      color: #667eea;
      text-decoration: none;
      font-weight: 600;
    }

    .empty-state a:hover {
      text-decoration: underline;
    }

    .loading {
      text-align: center;
      padding: 20px;
      color: #666;
    }

    @media (max-width: 768px) {
      .profile-container {
        grid-template-columns: 1fr;
      }

      .profile-header {
        flex-direction: column;
        gap: 15px;
        align-items: flex-start;
      }

      .profile-item {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class UserProfileComponent implements OnInit {
  currentUser: User | null = null;
  userProfile: UserProfile | null = null;
  orders: OrderResponse[] = [];
  latestOrderDate: string | null = null;
  favoriteRestaurants: string[] = [];
  editMode = false;
  loadingOrders = false;
  saveMessage = '';
  saveError = false;
  editData: { name: string; phone: string; addresses: string[] } = { name: '', phone: '', addresses: [''] };

  constructor(
    private userService: UserService,
    private orderService: OrderService,
    private router: Router
  ) {
    this.userService.currentUser$.subscribe(user => this.currentUser = user);
    this.currentUser = this.userService.getCurrentUser();
  }

  ngOnInit(): void {
    if (!this.currentUser) {
      this.router.navigate(['/login']);
      return;
    }
    this.favoriteRestaurants = [
      'Pizza Palace',
      'Sushi Express',
      'Burger Barn',
      'Tandoori Twist',
      'Pasta House',
      'Curry Corner'
    ];
    this.loadUserData();
    this.loadUserProfile();
  }

  private loadUserProfile(): void {
    if (!this.currentUser?.id) {
      return;
    }

    this.userService.getUserProfile(this.currentUser.id).subscribe({
      next: (user) => {
        this.userProfile = user;
        this.currentUser = user;
        this.userService.setCurrentUser(user);
      },
      error: () => {
        // keep existing local profile if backend fetch fails
      }
    });
  }

  loadUserData(): void {
    this.loadingOrders = true;
    this.orderService.getMyOrders().subscribe({
      next: (data: any[]) => {
        this.orders = [...data].sort((a, b) =>
          new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime()
        );
        this.latestOrderDate = this.getLatestOrderDate(this.orders);
        this.loadingOrders = false;
      },
      error: () => {
        this.loadingOrders = false;
      }
    });
  }

  private getLatestOrderDate(orders: OrderResponse[]): string | null {
    const sorted = orders
      .filter(order => !!order.createdAt)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());

    return sorted.length ? sorted[0].createdAt || null : null;
  }

  toggleEditMode(): void {
    this.saveMessage = '';
    this.saveError = false;
    this.editMode = !this.editMode;
    if (this.editMode && this.currentUser) {
      const addresses = this.currentUser.addresses?.length ? [...this.currentUser.addresses] : [this.currentUser.address || ''];
      this.editData = {
        name: this.currentUser.name || '',
        phone: this.currentUser.phone || '',
        addresses: addresses.length ? addresses : ['']
      };
    }
  }

  addAddress(): void {
    this.editData.addresses.push('');
  }

  removeAddress(index: number): void {
    if (this.editData.addresses.length > 1) {
      this.editData.addresses.splice(index, 1);
    } else {
      this.editData.addresses[0] = '';
    }
  }

  saveProfile(): void {
    if (!this.currentUser || this.currentUser.id == null) {
      return;
    }

    const updatedAddresses = this.editData.addresses.filter(addr => addr?.trim());
    const profileUpdate = {
      name: this.editData.name,
      phone: this.editData.phone,
      address: updatedAddresses[0] || this.currentUser.address,
      addresses: updatedAddresses
    };

    this.userService.updateUserProfile(this.currentUser.id, profileUpdate).subscribe({
      next: (updatedUser) => {
        this.currentUser = updatedUser;
        this.userService.setCurrentUser(updatedUser);
        this.editMode = false;
        this.saveMessage = 'Profile updated successfully.';
        this.saveError = false;
      },
      error: () => {
        this.saveMessage = 'Unable to save profile. Please try again.';
        this.saveError = true;
      }
    });
  }

  get totalOrders(): number {
    return this.userProfile?.totalOrders ?? this.orders.length;
  }

  get totalSpent(): number {
    return this.userProfile?.totalSpent ?? this.orders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);
  }

  get loyaltyLabel(): string {
    const orders = this.totalOrders;
    if (orders >= 20) {
      return 'Gold';
    }
    if (orders >= 10) {
      return 'Silver';
    }
    return 'Bronze';
  }

  logout(): void {
    this.userService.logout();
    this.router.navigate(['/']);
  }
}
