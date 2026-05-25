import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { RestaurantService, MenuItem, RestaurantWithMenu } from '../../services/restaurant.service';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-restaurant-menu',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="menu-wrapper">
      <!-- Back Button -->
      <div class="back-button">
        <button type="button" [routerLink]="['/restaurants']" class="btn-back">
          ← Back to Restaurants
        </button>
      </div>

      <!-- Restaurant Header -->
      <div *ngIf="restaurant" class="restaurant-header">
        <img *ngIf="restaurant.image" [src]="restaurant.image" [alt]="restaurant.name" class="restaurant-image">
        <div class="restaurant-info">
          <h1>{{ restaurant.name }}</h1>
          <p class="description">{{ restaurant.description }}</p>
          <div class="restaurant-details">
            <span class="detail">⭐ {{ restaurant.rating }}/5</span>
            <span class="detail">🚚 {{ restaurant.deliveryTime }} mins</span>
            <span class="detail">🍽️ {{ restaurant.cuisineType }}</span>
            <span class="detail">💰 Min: ₹{{ restaurant.minOrderValue }}</span>
          </div>
        </div>
      </div>

      <!-- Menu Section -->
      <div class="menu-container" *ngIf="!loading; else loadingTemplate">
        <div class="menu-header">
          <h2>Menu</h2>
          <div class="filter-section">
            <input 
              type="text" 
              [(ngModel)]="searchTerm" 
              placeholder="Search menu items..."
              class="search-input"
              (input)="filterMenu()">
            <select [(ngModel)]="selectedCategory" (change)="filterMenu()" class="category-select">
              <option value="">All Categories</option>
              <option *ngFor="let cat of categories" [value]="cat">{{ cat }}</option>
            </select>
          </div>
        </div>

        <!-- Menu Items Grid -->
        <div class="menu-grid" *ngIf="filteredMenu.length > 0; else noItemsTemplate">
          <div *ngFor="let item of filteredMenu" class="menu-item-card">
            <img *ngIf="item.image" [src]="item.image" [alt]="item.name" class="item-image">
            <div class="item-content">
              <h3>{{ item.name }}</h3>
              <p class="category-badge">{{ item.category }}</p>
              <p class="description">{{ item.description }}</p>
              <div class="item-footer">
                <span class="price">₹{{ item.price }}</span>
                <button 
                  type="button" 
                  class="btn-add"
                  (click)="addToCart(item)">
                  Add to Order
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ng-template #loadingTemplate>
        <div class="loading">Loading menu...</div>
      </ng-template>

      <ng-template #noItemsTemplate>
        <div class="no-items">
          <p>No menu items found</p>
        </div>
      </ng-template>

      <!-- Cart Summary -->
      <div class="cart-summary" *ngIf="cartItems.length > 0">
        <h3>Your Cart</h3>
        <div class="cart-items">
          <div *ngFor="let item of cartItems" class="cart-item">
            <span>{{ item.name }} x {{ item.quantity }}</span>
            <span class="item-total">₹{{ item.price * item.quantity }}</span>
            <button type="button" class="btn-remove" (click)="removeFromCart(item.id)">Remove</button>
          </div>
        </div>
        <div class="cart-total">
          <strong>Total: ₹{{ getCartTotal() }}</strong>
        </div>
        <button type="button" class="btn-checkout" (click)="proceedToOrder()">Proceed to Order</button>
      </div>
    </div>
  `,
  styles: [`
    .menu-wrapper {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px 1rem;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }

    .back-button {
      margin-bottom: 20px;
    }

    .btn-back {
      padding: 10px 18px;
      background-color: #f0f0f0;
      border: 1px solid #ddd;
      border-radius: 5px;
      cursor: pointer;
      font-size: 14px;
      transition: background 0.3s ease, transform 0.2s ease;
    }

    .btn-back:hover {
      background-color: #e0e0e0;
      transform: translateY(-1px);
    }

    .restaurant-header {
      display: flex;
      gap: 30px;
      margin-bottom: 40px;
      padding: 24px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 10px;
      align-items: center;
      flex-wrap: wrap;
    }

    .restaurant-image {
      width: 320px;
      height: 220px;
      object-fit: cover;
      border-radius: 10px;
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.14);
      flex-shrink: 0;
    }

    .restaurant-info h1 {
      font-size: clamp(2rem, 3vw, 2.75rem);
      margin: 0 0 10px 0;
      line-height: 1.05;
    }

    .description {
      margin-bottom: 15px;
      font-size: 0.98rem;
      opacity: 0.92;
      max-width: 700px;
    }

    .restaurant-details {
      display: flex;
      gap: 16px;
      flex-wrap: wrap;
    }

    .detail {
      background: rgba(255, 255, 255, 0.22);
      padding: 8px 15px;
      border-radius: 5px;
      font-size: 13px;
    }

    .menu-container {
      margin-bottom: 40px;
    }

    .menu-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
      flex-wrap: wrap;
      gap: 20px;
    }

    .menu-header h2 {
      font-size: 2rem;
      margin: 0;
    }

    .filter-section {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 15px;
      width: 100%;
    }

    .search-input,
    .category-select {
      width: 100%;
      padding: 10px 15px;
      border: 1px solid #ddd;
      border-radius: 5px;
      font-size: 14px;
      transition: border 0.3s ease, box-shadow 0.3s ease;
      min-width: 0;
    }

    .search-input:focus,
    .category-select:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 7px rgba(102, 126, 234, 0.18);
    }

    .menu-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }

    .menu-item-card {
      background: white;
      border: 1px solid #e0e0e0;
      border-radius: 10px;
      overflow: hidden;
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
    }

    .menu-item-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 10px 16px rgba(0, 0, 0, 0.12);
    }

    .item-image {
      width: 100%;
      height: 200px;
      object-fit: cover;
      background: #f0f0f0;
    }

    .item-content {
      padding: 16px;
    }

    .item-content h3 {
      margin: 0 0 8px 0;
      font-size: 1.05rem;
      color: #1f2937;
    }

    .category-badge {
      display: inline-block;
      background: #f0f0f0;
      padding: 5px 12px;
      border-radius: 999px;
      font-size: 12px;
      color: #475569;
      margin-bottom: 10px;
    }

    .description {
      font-size: 13px;
      color: #475569;
      margin-bottom: 12px;
      line-height: 1.6;
    }

    .item-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    .price {
      font-size: 1rem;
      font-weight: bold;
      color: #667eea;
    }

    .btn-add {
      padding: 8px 15px;
      background-color: #667eea;
      color: white;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-size: 13px;
      font-weight: 500;
      transition: background 0.3s ease, transform 0.2s ease;
    }

    .btn-add:hover {
      background-color: #5568d3;
    }

    .loading,
    .no-items {
      text-align: center;
      padding: 40px;
      color: #666;
      font-size: 16px;
    }

    .cart-summary {
      position: sticky;
      bottom: 0;
      background: white;
      border: 1px solid #e0e0e0;
      border-radius: 10px;
      padding: 20px;
      box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.1);
      width: 100%;
    }

    .cart-summary h3 {
      margin-top: 0;
      color: #333;
    }

    .cart-items {
      margin: 15px 0;
      max-height: 200px;
      overflow-y: auto;
    }

    .cart-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 0;
      border-bottom: 1px solid #f0f0f0;
      font-size: 14px;
      gap: 10px;
      flex-wrap: wrap;
    }

    .item-total {
      font-weight: bold;
      color: #667eea;
      margin: 0 15px;
    }

    .btn-remove {
      padding: 6px 10px;
      background-color: #ff6b6b;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 12px;
    }

    .btn-remove:hover {
      background-color: #ff5252;
    }

    .cart-total {
      padding: 15px;
      background: #f9f9f9;
      border-radius: 5px;
      text-align: right;
      font-size: 18px;
      margin: 15px 0;
    }

    .btn-checkout {
      width: 100%;
      padding: 12px;
      background-color: #51cf66;
      color: white;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-size: 16px;
      font-weight: 600;
      transition: background 0.3s ease, transform 0.2s ease;
    }

    .btn-checkout:hover {
      background-color: #40c057;
    }

    @media (max-width: 900px) {
      .restaurant-header {
        padding: 20px;
      }

      .restaurant-image {
        width: 100%;
        height: 240px;
      }
    }

    @media (max-width: 768px) {
      .restaurant-header {
        flex-direction: column;
        align-items: stretch;
      }

      .restaurant-image {
        width: 100%;
        height: 220px;
      }

      .menu-grid {
        grid-template-columns: 1fr;
      }

      .menu-header {
        flex-direction: column;
        align-items: stretch;
      }

      .filter-section {
        grid-template-columns: 1fr;
      }

      .cart-summary {
        position: static;
      }
    }
  `]
})
export class RestaurantMenuComponent implements OnInit {
  restaurant: RestaurantWithMenu | null = null;
  menuItems: MenuItem[] = [];
  filteredMenu: MenuItem[] = [];
  categories: string[] = [];
  searchTerm: string = '';
  selectedCategory: string = '';
  loading: boolean = true;
  restaurantId: number = 0;
  cartItems: Array<MenuItem & { quantity: number }> = [];
  isAuthenticated = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private restaurantService: RestaurantService,
    private userService: UserService
  ) { }

  ngOnInit(): void {
    this.userService.currentUser$.subscribe(user => {
      this.isAuthenticated = !!user;
    });

    this.route.params.subscribe(params => {
      this.restaurantId = params['id'];
      this.loadRestaurantMenu();
    });
  }

  loadRestaurantMenu(): void {
    this.loading = true;
    this.restaurantService.getRestaurantById(this.restaurantId).subscribe({
      next: (data) => {
        this.restaurant = data;
        this.menuItems = data.menu;
        this.filteredMenu = data.menu;
        this.extractCategories();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading restaurant menu:', error);
        this.restaurant = {
          id: this.restaurantId,
          name: 'Popular Restaurant',
          description: 'Browse curated favorites from our top kitchens.',
          rating: 4.6,
          image: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=900&h=500&fit=crop',
          deliveryTime: 30,
          minOrderValue: 199,
          cuisineType: 'All Cuisines',
          menu: this.getMockMenuData()
        };
        this.menuItems = this.restaurant.menu;
        this.filteredMenu = this.menuItems;
        this.extractCategories();
        this.loading = false;
      }
    });
  }

  extractCategories(): void {
    const uniqueCategories = [...new Set(this.menuItems.map(item => item.category))];
    this.categories = uniqueCategories.sort();
  }

  filterMenu(): void {
    let filtered = this.menuItems;

    if (this.selectedCategory) {
      filtered = filtered.filter(item => item.category === this.selectedCategory);
    }

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term)
      );
    }

    this.filteredMenu = filtered;
  }

  addToCart(item: MenuItem): void {
    const existingItem = this.cartItems.find(cartItem => cartItem.id === item.id);
    if (existingItem) {
      existingItem.quantity++;
    } else {
      this.cartItems.push({ ...item, quantity: 1 });
    }
  }

  removeFromCart(itemId: number): void {
    this.cartItems = this.cartItems.filter(item => item.id !== itemId);
  }

  getCartTotal(): number {
    return this.cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  proceedToOrder(): void {
    if (this.cartItems.length === 0) {
      window.alert('Please add items to your cart before proceeding to order.');
      return;
    }

    const items = this.cartItems
      .map(item => `${item.quantity}x ${item.name}`)
      .join(', ');

    const totalAmount = this.getCartTotal();
    localStorage.setItem('restaurant-menu-cart', JSON.stringify({ items, totalAmount }));

    if (!this.isAuthenticated) {
      window.alert('Please log in first to place an order.');
      this.router.navigate(['/login']);
      return;
    }

    this.router.navigate(['/']);
  }

  getMockMenuData(): MenuItem[] {
    return [
      {
        id: 1,
        name: 'Margherita Pizza',
        description: 'Fresh mozzarella, basil, and tomato on crispy crust',
        price: 299,
        category: 'Pizza',
        image: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=300&h=300&fit=crop'
      },
      {
        id: 2,
        name: 'Pepperoni Pizza',
        description: 'Loaded with pepperoni and mozzarella cheese',
        price: 349,
        category: 'Pizza',
        image: 'https://images.unsplash.com/photo-1628840042765-356cda07f4ee?w=300&h=300&fit=crop'
      },
      {
        id: 3,
        name: 'Veggie Supreme Pizza',
        description: 'Bell peppers, onions, mushrooms, and olives',
        price: 329,
        category: 'Pizza',
        image: 'https://images.unsplash.com/photo-1571407970349-bc63e96b2b30?w=300&h=300&fit=crop'
      },
      {
        id: 4,
        name: 'Classic Burger',
        description: 'Juicy beef patty with lettuce, tomato, and pickles',
        price: 199,
        category: 'Burger',
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&h=300&fit=crop'
      },
      {
        id: 5,
        name: 'Double Cheese Burger',
        description: 'Two beef patties with double cheese and special sauce',
        price: 249,
        category: 'Burger',
        image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=300&h=300&fit=crop'
      },
      {
        id: 6,
        name: 'Bacon Burger',
        description: 'Crispy bacon, cheddar, and fried onions',
        price: 279,
        category: 'Burger',
        image: 'https://images.unsplash.com/photo-1585238341710-4d4d50881757?w=300&h=300&fit=crop'
      },
      {
        id: 7,
        name: 'Veggie Burger',
        description: 'Plant-based patty with fresh vegetables',
        price: 189,
        category: 'Burger',
        image: 'https://images.unsplash.com/photo-1585228895084-e40541b61b4e?w=300&h=300&fit=crop'
      },
      {
        id: 8,
        name: 'Sushi Combo',
        description: 'Assorted sushi rolls with wasabi and ginger',
        price: 449,
        category: 'Sushi',
        image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=300&h=300&fit=crop'
      },
      {
        id: 9,
        name: 'Coca Cola',
        description: 'Cold refreshing cola drink',
        price: 79,
        category: 'Drinks',
        image: 'https://images.unsplash.com/photo-1554866585-9b11d82e5a93?w=300&h=300&fit=crop'
      }
    ];
  }
}
