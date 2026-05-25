import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image?: string;
}

export interface Restaurant {
  id: number;
  name: string;
  description: string;
  rating: number;
  image?: string;
  deliveryTime: number;
  minOrderValue: number;
  cuisineType: string;
}

export interface RestaurantWithMenu extends Restaurant {
  menu: MenuItem[];
}

@Injectable({
  providedIn: 'root'
})
export class RestaurantService {
  // Talk strictly to the Gateway port
  private gatewayUrl = 'http://localhost:8000/api/restaurants';

  constructor(private http: HttpClient) { }

  getRestaurants(): Observable<Restaurant[]> {
    return this.http.get<Restaurant[]>(this.gatewayUrl);
  }

  getRestaurantById(id: number): Observable<RestaurantWithMenu> {
    return this.http.get<RestaurantWithMenu>(`${this.gatewayUrl}/${id}`);
  }

  getRestaurantMenu(restaurantId: number): Observable<MenuItem[]> {
    return this.http.get<MenuItem[]>(`${this.gatewayUrl}/${restaurantId}/menu`);
  }

  searchRestaurants(query: string): Observable<Restaurant[]> {
    return this.http.get<Restaurant[]>(`${this.gatewayUrl}/search?q=${query}`);
  }

  getRestaurantsByCategory(category: string): Observable<Restaurant[]> {
    return this.http.get<Restaurant[]>(`${this.gatewayUrl}/category/${category}`);
  }
}
