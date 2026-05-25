import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';

export interface User {
  id?: number;
  email: string;
  name: string;
  phone: string;
  address: string;
  addresses?: string[];
  role: 'USER' | 'ADMIN';
}

export interface UserProfile extends User {
  totalOrders: number;
  totalSpent: number;
  joinDate: string;
  favorites: number[];
}

export interface FavoriteRestaurant {
  restaurantId: number;
  restaurantName: string;
  addedDate: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private currentUser = new BehaviorSubject<User | null>(this.getUserFromStorage());
  public currentUser$ = this.currentUser.asObservable();
  private gatewayUrl = 'http://localhost:8000/api/users';

  constructor(private http: HttpClient) { }

  getCurrentUser(): User | null {
    return this.currentUser.value;
  }

  setCurrentUser(user: User): void {
    this.currentUser.next(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
  }

  private getUserFromStorage(): User | null {
    const stored = localStorage.getItem('currentUser');
    return stored ? JSON.parse(stored) : null;
  }

  getUserProfile(userId: number): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.gatewayUrl}/${userId}`);
  }

  updateUserProfile(userId: number, profile: Partial<User>): Observable<User> {
    return this.http.put<User>(`${this.gatewayUrl}/${userId}`, profile);
  }

  addFavoriteRestaurant(restaurantId: number): Observable<any> {
    return this.http.post(`${this.gatewayUrl}/favorites`, { restaurantId });
  }

  removeFavoriteRestaurant(restaurantId: number): Observable<any> {
    return this.http.delete(`${this.gatewayUrl}/favorites/${restaurantId}`);
  }

  getFavoriteRestaurants(userId: number): Observable<FavoriteRestaurant[]> {
    return this.http.get<FavoriteRestaurant[]>(`${this.gatewayUrl}/${userId}/favorites`);
  }

  logout(): void {
    this.currentUser.next(null);
    localStorage.removeItem('currentUser');
    localStorage.removeItem('token');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRole');
  }
}
