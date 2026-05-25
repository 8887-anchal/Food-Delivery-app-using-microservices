import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { OrderService, OrderRequest, OrderResponse } from '../../services/order.service';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-order-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="order-wrapper">
      <div class="hero-banner">
        <img src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1600&h=900&fit=crop&utm_source=chatgpt.com" alt="Delicious Food" class="hero-image">
        <div class="hero-overlay">
          <h1>🍕 Fast & Fresh Delivery</h1>
          <p>Get your favorite food delivered in 30 minutes</p>
        </div>
      </div>

      <div class="order-container">
        <div class="form-header">
          <h2>Complete Your Order</h2>
          <p class="subtitle">Fill in your details to proceed to checkout</p>
          <p class="browse-link">Or <a routerLink="/restaurants" style="color: #667eea; text-decoration: none; font-weight: 600;">browse our restaurants</a></p>
        </div>

        <div class="auth-warning" *ngIf="!isAuthenticated">
          You must <a routerLink="/login">log in</a> before loading saved orders or placing a new order.
        </div>

        <div class="featured-items">
          <div *ngFor="let item of menuItems" class="food-card">
            <img [src]="item.image" [alt]="item.title">
            <div class="food-content">
              <strong>{{ item.title }}</strong>
              <p>{{ item.description }}</p>
              <div class="food-footer">
                <span class="food-price">₹{{ item.price }}</span>
                <button type="button" class="add-button" (click)="addMenuItemToCart(item)">+ Add</button>
              </div>
            </div>
          </div>
        </div>

        <div class="cart-summary">
          <div class="cart-header">
            <h3>Your Cart</h3>
            <span>{{ cartItems.length }} {{ cartItems.length === 1 ? 'item' : 'items' }}</span>
          </div>
          <div *ngIf="cartItems.length > 0" class="cart-items">
            <div class="cart-row" *ngFor="let cartItem of cartItems">
              <span>{{ cartItem.quantity }} × {{ cartItem.title }}</span>
              <span>₹{{ cartItem.price * cartItem.quantity }}</span>
            </div>
            <div class="cart-row total-row">
              <strong>Current order total</strong>
              <strong>₹{{ orderData.totalAmount }}</strong>
            </div>
          </div>
          <div *ngIf="cartItems.length === 0" class="empty-cart">
            <p>Choose your favorites and tap + Add to build an order like Zomato.</p>
          </div>
          <p class="input-note">
            Important: this email will be used for order confirmation and tracking. It should match your logged-in account.
          </p>
        </div>

        <form class="order-form" (ngSubmit)="submitOrder()">
          <div class="form-group">
            <label for="items" class="form-label">
              <span class="icon">🛒</span> Your Items Summary
            </label>
            <textarea 
              id="items" 
              class="form-input textarea" 
              [(ngModel)]="orderData.items"
              name="items"
              placeholder="e.g., 1x Pepperoni Pizza, 1x Garlic Bread, 1x Coca-Cola"
              rows="3"></textarea>
          </div>

          <div class="form-group">
            <label for="total" class="form-label">
              <span class="icon">💰</span> Total Amount
            </label>
            <div class="input-wrapper">
              <span class="currency">₹</span>
              <input 
                id="total" 
                class="form-input amount-input" 
                type="number" 
                [(ngModel)]="orderData.totalAmount"
                name="total"
                placeholder="0.00"
                step="0.01"
                min="0">
            </div>
          </div>

          <div class="order-summary">
            <div class="summary-row">
              <span>Subtotal:</span>
              <span>{{ '₹' + getSubtotal() }}</span>
            </div>
            <div class="summary-row">
              <span>Delivery Fee:</span>
              <span>₹49</span>
            </div>
            <div class="summary-row total">
              <span>Total:</span>
              <span>{{ '₹' + getTotal() }}</span>
            </div>
          </div>

          <button 
            type="submit" 
            class="submit-btn"
            [disabled]="!isAuthenticated || isSubmitting || !orderData.customerEmail || !orderData.items || !orderData.totalAmount">
            <span class="btn-icon">🚀</span>
            <span>{{ isSubmitting ? 'Placing Order...' : 'Place Order Now' }}</span>
          </button>

          <p class="submit-status" *ngIf="submitMessage" [class.error]="submitError">
            {{ submitMessage }}
          </p>

          <p class="terms">By placing an order, you agree to our Terms & Conditions</p>
          <a routerLink="/admin" class="admin-link">View admin dashboard</a>
        </form>

        <section class="recent-orders">
          <div class="recent-header">
            <div>
              <h3>Recent Orders</h3>
              <p *ngIf="isAuthenticated">{{ orders.length }} saved in backend</p>
              <p *ngIf="!isAuthenticated">Please log in to view your saved orders.</p>
            </div>
            <button *ngIf="isAuthenticated" type="button" class="refresh-btn" (click)="loadOrders()" [disabled]="isLoadingOrders">
              {{ isLoadingOrders ? 'Loading...' : 'Refresh' }}
            </button>
          </div>

          <p class="empty-state" *ngIf="!isLoadingOrders && isAuthenticated && orders.length === 0">
            No orders yet.
          </p>

          <p class="empty-state" *ngIf="!isAuthenticated">
            You must be logged in to see orders.
          </p>

          <div class="orders-list" *ngIf="isAuthenticated && orders.length > 0">
            <article class="order-card" *ngFor="let order of orders">
              <div>
                <strong>#{{ order.id }} {{ order.items }}</strong>
                <span>{{ order.customerEmail }}</span>
              </div>
              <div class="order-meta">
                <span>₹{{ order.totalAmount }}</span>
                <small>{{ order.status }}</small>
              </div>
            </article>
          </div>
        </section>
      </div>
    </div>
  `,
  styles: [
    `
      /* (Existing styles remain unchanged) */
      .order-wrapper {
        background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
        min-height: 100vh;
        padding-bottom: 2rem;
      }

      .hero-banner {
        position: relative;
        height: 300px;
        overflow: hidden;
        margin-bottom: 2rem;
      }

      .hero-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .hero-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.4);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        color: white;
        text-align: center;
        padding: 2rem;
      }

      .hero-overlay h1 {
        font-size: clamp(1.75rem, 4vw, 2.75rem);
        margin: 0;
        font-weight: 700;
        text-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
      }

      .hero-overlay p {
        font-size: clamp(0.95rem, 2vw, 1.2rem);
        margin: 0.5rem 0 0;
        text-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);
      }

      .order-container {
        width: min(100%, 700px);
        margin: -50px auto 0;
        padding: 2.5rem;
        background: white;
        border-radius: 1.5rem;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
        position: relative;
        z-index: 10;
      }

      .form-header {
        text-align: center;
        margin-bottom: 2.5rem;
      }

      .form-header h2 {
        margin: 0;
        font-size: 1.75rem;
        color: #202124;
        font-weight: 700;
      }

      .subtitle {
        margin: 0.75rem 0 0;
        color: #666;
        font-size: 0.95rem;
      }

      .browse-link {
        margin: 1rem 0 0;
        color: #666;
        font-size: 0.95rem;
      }

      .featured-items {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 1rem;
        margin-bottom: 1.5rem;
      }

      .food-card {
        background: #fff;
        border: 1px solid #e6e8eb;
        border-radius: 1rem;
        overflow: hidden;
        display: grid;
        grid-template-rows: auto 1fr auto;
        transition: transform 0.2s ease, box-shadow 0.2s ease;
      }

      .food-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 16px 36px rgba(0, 0, 0, 0.08);
      }

      .food-card img {
        width: 100%;
        height: 150px;
        object-fit: cover;
      }

      .food-content {
        padding: 1rem;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .food-content strong {
        font-size: 1rem;
        color: #202124;
        margin-bottom: 0.25rem;
      }

      .food-content p {
        margin: 0;
        color: #555;
        font-size: 0.9rem;
        line-height: 1.4;
      }

      .food-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.5rem;
        margin-top: 0.5rem;
      }

      .food-price {
        font-weight: 700;
        color: #ff4757;
      }

      .add-button {
        border: none;
        border-radius: 999px;
        background: #ff4757;
        color: white;
        padding: 0.65rem 1rem;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.2s ease, transform 0.2s ease;
      }

      .add-button:hover {
        background: #e63d56;
        transform: translateY(-1px);
      }

      .cart-summary {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 1rem;
        padding: 1.25rem;
        margin-bottom: 1.5rem;
      }

      .cart-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
      }

      .cart-header h3 {
        margin: 0;
        font-size: 1rem;
        color: #202124;
      }

      .cart-header span {
        color: #475569;
        font-size: 0.9rem;
      }

      .cart-items {
        display: grid;
        gap: 0.75rem;
        margin-bottom: 1rem;
      }

      .cart-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        color: #334155;
        font-size: 0.95rem;
      }

      .cart-row.total-row {
        border-top: 1px solid #dbeafe;
        padding-top: 0.75rem;
        font-weight: 700;
      }

      .empty-cart {
        color: #64748b;
        font-size: 0.95rem;
        margin-bottom: 1rem;
      }

      .order-form {
        display: grid;
        gap: 1.5rem;
      }

      .form-group {
        display: grid;
        gap: 0.65rem;
      }

      .form-label {
        font-size: 0.95rem;
        font-weight: 700;
        color: #202124;
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .icon {
        font-size: 1.2rem;
      }

      .form-input {
        width: 100%;
        padding: 0.95rem 1.25rem;
        border: 2px solid #e0e0e0;
        border-radius: 0.95rem;
        font-size: 1rem;
        color: #202124;
        background: #fafafa;
        font-family: inherit;
        transition: all 0.2s ease;
      }

      .form-input:focus {
        outline: none;
        border-color: #ff4757;
        background: white;
        box-shadow: 0 0 0 4px rgba(255, 71, 87, 0.12);
      }

      .textarea {
        resize: vertical;
        min-height: 80px;
      }

      .input-wrapper {
        position: relative;
        display: flex;
        align-items: center;
      }

      .currency {
        position: absolute;
        left: 1.25rem;
        font-weight: 700;
        color: #ff4757;
        font-size: 1.1rem;
      }

      .amount-input {
        padding-left: 2.5rem;
      }

      .order-summary {
        background: linear-gradient(135deg, #f5f7fa 0%, #e9ecef 100%);
        padding: 1.5rem;
        border-radius: 1rem;
        margin-bottom: 1.5rem;
      }

      .summary-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 0.95rem;
        margin-bottom: 0.75rem;
        color: #666;
      }

      .summary-row.total {
        border-top: 2px solid rgba(0, 0, 0, 0.1);
        padding-top: 1rem;
        margin-bottom: 0;
        font-weight: 700;
        font-size: 1.1rem;
        color: #202124;
      }

      .submit-btn {
        width: 100%;
        padding: 1.15rem;
        background: linear-gradient(135deg, #ff4757 0%, #ff6b7a 100%);
        color: white;
        border: none;
        border-radius: 0.95rem;
        font-size: 1.05rem;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.3s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
      }

      .submit-btn:hover:not(:disabled) {
        background: linear-gradient(135deg, #e63d56 0%, #ff5969 100%);
        transform: translateY(-2px);
        box-shadow: 0 12px 24px rgba(255, 71, 87, 0.3);
      }

      .submit-btn:disabled {
        background: #ccc;
        cursor: not-allowed;
        opacity: 0.6;
      }

      .submit-status {
        background: #e8f5e9;
        border: 1px solid #a5d6a7;
        border-radius: 0.8rem;
        color: #1b5e20;
        font-weight: 700;
        padding: 0.85rem 1rem;
        text-align: center;
      }

      .submit-status.error {
        background: #ffebee;
        border-color: #ffcdd2;
        color: #b71c1c;
      }

      .btn-icon {
        font-size: 1.2rem;
      }

      .terms {
        text-align: center;
        font-size: 0.85rem;
        color: #999;
        margin: 1rem 0 0;
      }

      .admin-link {
        display: inline-flex;
        margin-top: 1rem;
        align-items: center;
        justify-content: center;
        width: 100%;
        padding: 0.95rem 1rem;
        background: #202124;
        color: white;
        border-radius: 0.95rem;
        text-decoration: none;
        font-weight: 700;
        transition: transform 0.2s ease, background 0.2s ease;
      }

      .admin-link:hover {
        transform: translateY(-1px);
        background: #333;
      }

      .recent-orders {
        border-top: 2px solid #f0f0f0;
        margin-top: 2.25rem;
        padding-top: 1.75rem;
      }

      .recent-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        margin-bottom: 1rem;
      }

      .recent-header h3 {
        color: #202124;
        font-size: 1.2rem;
        margin: 0;
      }

      .recent-header p {
        color: #777;
        font-size: 0.85rem;
        margin: 0.25rem 0 0;
      }

      .refresh-btn {
        background: #202124;
        border: 0;
        border-radius: 0.7rem;
        color: white;
        cursor: pointer;
        font-weight: 700;
        padding: 0.7rem 0.95rem;
      }

      .refresh-btn:disabled {
        cursor: wait;
        opacity: 0.6;
      }

      .empty-state {
        background: #fafafa;
        border: 1px dashed #d6d6d6;
        border-radius: 0.85rem;
        color: #777;
        padding: 1rem;
        text-align: center;
      }

      .orders-list {
        display: grid;
        gap: 0.85rem;
        max-height: 320px;
        overflow: auto;
      }

      .order-card {
        align-items: center;
        background: #fafafa;
        border: 1px solid #ececec;
        border-radius: 0.85rem;
        display: flex;
        gap: 1rem;
        justify-content: space-between;
        padding: 1rem;
      }

      .order-card strong,
      .order-card span {
        display: block;
      }

      .order-card strong {
        color: #202124;
        font-size: 0.95rem;
      }

      .order-card span {
        color: #666;
        font-size: 0.85rem;
        margin-top: 0.25rem;
        overflow-wrap: anywhere;
      }

      .order-meta {
        min-width: 80px;
        text-align: right;
      }

      .order-meta span {
        color: #ff4757;
        font-weight: 800;
      }

      .order-meta small {
        color: #1b5e20;
        display: block;
        font-weight: 700;
        margin-top: 0.25rem;
      }

      @media (max-width: 600px) {
        .hero-banner {
          height: 200px;
          margin-bottom: 1rem;
        }

        .order-container {
          width: calc(100% - 1rem);
          margin: -30px 0.5rem 0;
          padding: 1.5rem;
          border-radius: 1rem;
        }

        .featured-items {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.75rem;
          margin-bottom: 1.5rem;
          padding-bottom: 1.5rem;
        }

        .food-item img {
          width: 80px;
          height: 80px;
        }

        .form-input {
          padding: 0.9rem 1rem;
        }

      .input-note {
        display: block;
        margin-top: 0.75rem;
        color: #475569;
        font-size: 0.9rem;
      }
          text-align: left;
          min-width: auto;
        }

        .order-card {
          gap: 0.75rem;
        }

        .order-summary {
          padding: 1.25rem;
        }
      }
    `
  ]
})
export class OrderFormComponent implements OnInit {
  localCartKey = 'restaurant-menu-cart';

  orderData: OrderRequest = {
    customerEmail: '',
    items: '',
    totalAmount: 0
  };

  orders: OrderResponse[] = [];
  cartItems: { title: string; price: number; quantity: number }[] = [];
  menuItems = [
    {
      title: 'Margherita Pizza',
      description: 'Classic tomato, mozzarella, and basil on a crisp crust.',
      price: 299,
      image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&h=350&fit=crop'
    },
    {
      title: 'Classic Burger',
      description: 'Juicy beef patty, lettuce, tomato, and special sauce.',
      price: 199,
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&h=350&fit=crop'
    },
    {
      title: 'Sushi Combo',
      description: 'Fresh salmon, avocado rolls, and spicy mayo dip.',
      price: 449,
      image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=350&fit=crop'
    },
    {
      title: 'Chicken Tacos',
      description: 'Soft tacos filled with grilled chicken and salsa verde.',
      price: 229,
      image: 'https://images.unsplash.com/photo-1552332386-f8dd00dc2f85?w=500&h=350&fit=crop'
    },
    {
      title: 'Caesar Salad',
      description: 'Crisp romaine, parmesan, and creamy Caesar dressing.',
      price: 159,
      image: 'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=500&h=350&fit=crop'
    },
    {
      title: 'Veggie Wrap',
      description: 'Filled with hummus, greens, and roasted vegetables.',
      price: 179,
      image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=500&h=350&fit=crop'
    },
    {
      title: 'Mango Lassi',
      description: 'Creamy mango yogurt drink with a hint of cardamom.',
      price: 89,
      image: 'https://images.unsplash.com/photo-1543332164-3e0f623cc6cc?w=500&h=350&fit=crop'
    },
    {
      title: 'Chocolate Brownie',
      description: 'Rich chocolate brownie with a gooey center.',
      price: 99,
      image: 'https://images.unsplash.com/photo-1606312610870-d4233b342d8d?w=500&h=350&fit=crop'
    }
  ];
  isLoadingOrders = false;
  isSubmitting = false;
  submitMessage = '';
  submitError = false;

  isAuthenticated = false;
  authSubscription?: Subscription;

  constructor(private orderService: OrderService, private userService: UserService, private router: Router) {}

  ngOnInit(): void {
    this.authSubscription = this.userService.currentUser$.subscribe((user) => {
      this.isAuthenticated = !!user;
      if (this.isAuthenticated) {
        this.orderData.customerEmail = user?.email || '';
        this.submitMessage = '';
        this.submitError = false;
        this.loadOrders();
      } else {
        this.orders = [];
        this.submitMessage = 'Please log in to view your orders and place a new order.';
        this.submitError = false;
        this.router.navigate(['/login']);
      }
    });

    this.loadCartFromStorage();
  }

  ngOnDestroy(): void {
    this.authSubscription?.unsubscribe();
  }

  loadOrders(): void {
    if (!this.isAuthenticated) {
      this.orders = [];
      this.isLoadingOrders = false;
      return;
    }

    this.isLoadingOrders = true;
    this.orderService.getMyOrders().subscribe({
      next: (orders: any[]) => {
        this.orders = [...orders].reverse();
        this.isLoadingOrders = false;
      },
      error: () => {
        this.submitMessage = 'Could not load backend orders. Check if gateway is running on port 8000.';
        this.submitError = true;
        this.isLoadingOrders = false;
      }
    });
  }

  loadCartFromStorage(): void {
    const savedCart = localStorage.getItem(this.localCartKey);
    if (!savedCart) {
      return;
    }

    try {
      const cart = JSON.parse(savedCart);
      if (cart.items) {
        this.orderData.items = cart.items;
      }
      if (cart.totalAmount) {
        this.orderData.totalAmount = cart.totalAmount;
      }
      if (cart.cartItems) {
        this.cartItems = cart.cartItems;
      }
      this.submitMessage = 'Loaded items from your restaurant cart. Review before placing order.';
      this.submitError = false;
    } catch {
      // Ignore invalid stored cart data
    }
  }

  addMenuItemToCart(menuItem: { title: string; price: number; description?: string }): void {
    const existing = this.cartItems.find((item) => item.title === menuItem.title);
    if (existing) {
      existing.quantity += 1;
    } else {
      this.cartItems.push({ title: menuItem.title, price: menuItem.price, quantity: 1 });
    }
    this.updateCartSummary();
    this.saveCartToStorage();
    this.submitMessage = `${menuItem.title} added to cart.`;
    this.submitError = false;
  }

  updateCartSummary(): void {
    this.orderData.items = this.cartItems
      .map((item) => `${item.quantity}x ${item.title}`)
      .join(', ');
    this.orderData.totalAmount = this.cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
  }

  saveCartToStorage(): void {
    localStorage.setItem(
      this.localCartKey,
      JSON.stringify({
        items: this.orderData.items,
        totalAmount: this.orderData.totalAmount,
        cartItems: this.cartItems
      })
    );
  }

  getSubtotal(): string {
    return (this.orderData.totalAmount * 0.9).toFixed(2);
  }

  getTotal(): string {
    return (this.orderData.totalAmount + 49).toFixed(2);
  }

  submitOrder(): void {
    if (!this.isAuthenticated) {
      this.submitMessage = 'Please log in before placing an order.';
      this.submitError = true;
      return;
    }

    this.isSubmitting = true;
    this.submitMessage = '';
    this.submitError = false;

    this.orderService.placeOrder(this.orderData).subscribe({
      next: (response) => {
        this.submitMessage = `Order #${response.id} placed successfully.`;
        this.clearSavedCart();
        this.orderData = { customerEmail: '', items: '', totalAmount: 0 };
        this.isSubmitting = false;
        this.loadOrders();
      },
      error: () => {
        this.submitMessage = 'Checkout failed. Verify the gateway and order service are running.';
        this.submitError = true;
        this.isSubmitting = false;
      }
    });
  }

  clearSavedCart(): void {
    localStorage.removeItem(this.localCartKey);
  }
}