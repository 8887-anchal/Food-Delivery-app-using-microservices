import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { RestaurantService, Restaurant } from '../../services/restaurant.service';

@Component({
  selector: 'app-restaurants-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="restaurants-wrapper">
      <!-- Hero Banner -->
      <div class="hero-banner">
        <img src="https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=1200&h=500&fit=crop" alt="Restaurants" class="hero-image">
        <div class="hero-overlay">
          <h1>🍽️ Browse Restaurants</h1>
          <p>Discover your favorite restaurants and explore their menus</p>
          <div class="hero-stats">
            <div class="stat-card">
              <strong>{{ restaurants.length }}</strong>
              <span>Restaurants</span>
            </div>
            <div class="stat-card">
              <strong>{{ averageRating.toFixed(1) }} ⭐</strong>
              <span>Average Rating</span>
            </div>
            <div class="stat-card">
              <strong>{{ averageDelivery }} min</strong>
              <span>Avg Delivery</span>
            </div>
          </div>
        </div>
      </div>

      <div class="top-cuisines" *ngIf="cuisines.length > 0">
        <span class="cuisine-chip" *ngFor="let cuisine of cuisines">{{ cuisine }}</span>
      </div>

      <!-- Filter Section -->
      <div class="filter-container">
        <div class="search-section">
          <input 
            type="text" 
            [(ngModel)]="searchTerm" 
            placeholder="Search restaurants..."
            class="search-input"
            (input)="filterRestaurants()">
          <select [(ngModel)]="selectedCuisine" (change)="filterRestaurants()" class="filter-select">
            <option value="">All Cuisines</option>
            <option *ngFor="let cuisine of cuisines" [value]="cuisine">{{ cuisine }}</option>
          </select>
          <select [(ngModel)]="selectedRating" (change)="filterRestaurants()" class="filter-select">
            <option value="">All Ratings</option>
            <option value="4">4+ Stars</option>
            <option value="3">3+ Stars</option>
            <option value="2">2+ Stars</option>
          </select>
        </div>
      </div>

      <!-- Restaurants Grid -->
      <div class="restaurants-container" *ngIf="!loading; else loadingTemplate">
        <div class="restaurants-grid" *ngIf="filteredRestaurants.length > 0; else noRestaurantsTemplate">
          <div *ngFor="let restaurant of filteredRestaurants" class="restaurant-card">
            <div class="restaurant-image-container">
              <img *ngIf="restaurant.image" [src]="restaurant.image" [alt]="restaurant.name" class="restaurant-image">
              <div class="delivery-badge">{{ restaurant.deliveryTime }} min</div>
              <div class="rating-badge">⭐ {{ restaurant.rating }}</div>
            </div>
            <div class="restaurant-content">
              <h3>{{ restaurant.name }}</h3>
              <p class="cuisine">{{ restaurant.cuisineType }}</p>
              <p class="description">{{ restaurant.description }}</p>
              <div class="restaurant-footer">
                <span class="min-order">Min: ₹{{ restaurant.minOrderValue }}</span>
                <button 
                  type="button" 
                  class="btn-view-menu"
                  [routerLink]="['/menu', restaurant.id]">
                  View Menu →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ng-template #loadingTemplate>
        <div class="loading">Loading restaurants...</div>
      </ng-template>

      <ng-template #noRestaurantsTemplate>
        <div class="no-results">
          <p>No restaurants found matching your criteria</p>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .restaurants-wrapper {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }

    .hero-banner {
      position: relative;
      min-height: 320px;
      height: auto;
      margin-bottom: 40px;
      border-radius: 10px;
      overflow: hidden;
    }

    .hero-image {
      width: 100%;
      height: 100%;
      min-height: 320px;
      object-fit: cover;
    }

    .hero-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.42);
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      color: white;
      text-align: center;
      padding: 0 1rem;
    }

    .hero-overlay h1 {
      font-size: clamp(2.25rem, 4vw, 3.2rem);
      margin: 0 0 10px 0;
      text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.35);
      line-height: 1.05;
    }

    .hero-overlay p {
      font-size: clamp(1rem, 1.4vw, 1.1rem);
      margin: 0;
      text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.35);
      max-width: 760px;
    }

    .filter-container {
      max-width: 1200px;
      margin: 0 auto 40px;
      padding: 20px 1rem;
    }

    .search-section {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 15px;
    }

    .search-input,
    .filter-select {
      width: 100%;
      padding: 12px 15px;
      border: 1px solid #ddd;
      border-radius: 5px;
      font-size: 14px;
      transition: all 0.3s ease;
      min-width: 0;
    }

    .search-input:focus,
    .filter-select:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 5px rgba(102, 126, 234, 0.1);
    }

    .restaurants-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 1rem;
    }

    .restaurants-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 25px;
      margin-bottom: 40px;
    }

    .restaurant-card {
      background: white;
      border: 1px solid #e0e0e0;
      border-radius: 10px;
      overflow: hidden;
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      cursor: pointer;
    }

    .restaurant-card:hover {
      transform: translateY(-6px);
      box-shadow: 0 10px 18px rgba(0, 0, 0, 0.12);
    }

    .restaurant-image-container {
      position: relative;
      height: 220px;
      overflow: hidden;
      background: #f0f0f0;
    }

    .restaurant-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.3s ease;
    }

    .restaurant-card:hover .restaurant-image {
      transform: scale(1.03);
    }

    .delivery-badge,
    .rating-badge {
      position: absolute;
      background: rgba(0, 0, 0, 0.72);
      color: white;
      padding: 8px 12px;
      border-radius: 5px;
      font-size: 12px;
      font-weight: 600;
    }

    .delivery-badge {
      top: 10px;
      right: 10px;
    }

    .rating-badge {
      top: 10px;
      left: 10px;
      background: #51cf66;
    }

    .restaurant-content {
      padding: 20px;
    }

    .restaurant-content h3 {
      margin: 0 0 8px 0;
      font-size: 1.1rem;
      color: #1f2937;
    }

    .cuisine {
      color: #64748b;
      font-size: 12px;
      margin: 0 0 8px 0;
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }

    .description {
      color: #475569;
      font-size: 13px;
      margin: 0 0 15px 0;
      line-height: 1.6;
      min-height: 30px;
    }

    .restaurant-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 12px;
      border-top: 1px solid #f0f0f0;
      flex-wrap: wrap;
      gap: 12px;
    }

    .top-cuisines {
      max-width: 1200px;
      margin: -45px auto 30px;
      padding: 20px 1rem;
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      justify-content: center;
    }

    .cuisine-chip {
      padding: 10px 16px;
      background: rgba(255, 255, 255, 0.92);
      border: 1px solid rgba(148, 163, 184, 0.35);
      border-radius: 999px;
      color: #334155;
      font-size: 13px;
      font-weight: 700;
      box-shadow: 0 6px 20px rgba(15, 23, 42, 0.06);
    }

    .hero-stats {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 20px;
      justify-content: center;
    }

    .stat-card {
      min-width: 130px;
      background: rgba(255, 255, 255, 0.14);
      border: 1px solid rgba(255, 255, 255, 0.24);
      padding: 15px 18px;
      border-radius: 16px;
      text-align: center;
      color: white;
      backdrop-filter: blur(8px);
    }

    .stat-card strong {
      display: block;
      font-size: 1.2rem;
      margin-bottom: 6px;
    }

    .stat-card span {
      font-size: 0.9rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      opacity: 0.88;
    }

    .min-order {
      font-size: 13px;
      color: #667eea;
      font-weight: 600;
    }

    .btn-view-menu {
      padding: 8px 16px;
      background-color: #667eea;
      color: white;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-size: 13px;
      font-weight: 600;
      transition: background 0.3s ease, transform 0.2s ease;
    }

    .btn-view-menu:hover {
      background-color: #5568d3;
    }

    .loading,
    .no-results {
      text-align: center;
      padding: 60px 20px;
      color: #475569;
      font-size: 16px;
    }

    @media (max-width: 1024px) {
      .hero-overlay h1 {
        font-size: 2.5rem;
      }

      .hero-overlay p {
        font-size: 1rem;
      }
    }

    @media (max-width: 768px) {
      .hero-banner {
        min-height: 280px;
      }

      .hero-image {
        min-height: 280px;
      }

      .hero-overlay h1 {
        font-size: 2rem;
      }

      .hero-overlay p {
        font-size: 0.95rem;
      }

      .search-section {
        grid-template-columns: 1fr;
      }

      .restaurants-grid {
        grid-template-columns: 1fr;
      }

      .restaurant-footer {
        flex-direction: column;
        align-items: stretch;
      }
    }
  `]
})
export class RestaurantsListComponent implements OnInit {
  restaurants: Restaurant[] = [];
  filteredRestaurants: Restaurant[] = [];
  cuisines: string[] = [];
  searchTerm: string = '';
  selectedCuisine: string = '';
  selectedRating: string = '';
  loading: boolean = true;

  constructor(private restaurantService: RestaurantService) { }

  ngOnInit(): void {
    this.loadRestaurants();
  }

  loadRestaurants(): void {
    this.loading = true;
    this.restaurantService.getRestaurants().subscribe({
      next: (data) => {
        this.restaurants = data;
        this.filteredRestaurants = data;
        this.extractCuisines();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading restaurants:', error);
        // Mock data for demo if API fails
        this.restaurants = this.getMockRestaurants();
        this.filteredRestaurants = this.restaurants;
        this.extractCuisines();
        this.loading = false;
      }
    });
  }

  extractCuisines(): void {
    const uniqueCuisines = [...new Set(this.restaurants.map(r => r.cuisineType))];
    this.cuisines = uniqueCuisines.sort();
  }

  get averageRating(): number {
    if (!this.restaurants.length) {
      return 0;
    }
    return this.restaurants.reduce((sum, r) => sum + r.rating, 0) / this.restaurants.length;
  }

  get averageDelivery(): number {
    if (!this.restaurants.length) {
      return 0;
    }
    return Math.round(this.restaurants.reduce((sum, r) => sum + r.deliveryTime, 0) / this.restaurants.length);
  }

  filterRestaurants(): void {
    let filtered = this.restaurants;

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(r =>
        r.name.toLowerCase().includes(term) ||
        r.description.toLowerCase().includes(term)
      );
    }

    if (this.selectedCuisine) {
      filtered = filtered.filter(r => r.cuisineType === this.selectedCuisine);
    }

    if (this.selectedRating) {
      const ratingThreshold = parseFloat(this.selectedRating);
      filtered = filtered.filter(r => r.rating >= ratingThreshold);
    }

    this.filteredRestaurants = filtered;
  }

  getMockRestaurants(): Restaurant[] {
    return [
      {
        id: 1,
        name: 'Pizza Palace',
        description: 'Authentic Italian pizza and pasta',
        rating: 4.5,
        image: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=400&h=300&fit=crop',
        deliveryTime: 30,
        minOrderValue: 299,
        cuisineType: 'Italian'
      },
      {
        id: 2,
        name: 'Burger Barn',
        description: 'Premium burgers and fast food',
        rating: 4.2,
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop',
        deliveryTime: 25,
        minOrderValue: 199,
        cuisineType: 'American'
      },
      {
        id: 3,
        name: 'Sushi Express',
        description: 'Fresh sushi and Japanese cuisine',
        rating: 4.7,
        image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400&h=300&fit=crop',
        deliveryTime: 35,
        minOrderValue: 449,
        cuisineType: 'Japanese'
      }
    ];
  }
}
