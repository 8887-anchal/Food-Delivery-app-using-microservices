import { Routes } from '@angular/router';
import { OrderFormComponent } from './components/order-form/order-form';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard';
import { AdminEnhancedComponent } from './components/admin-enhanced/admin-enhanced';
import { LoginComponent } from './components/login/login';
import { RestaurantsListComponent } from './components/restaurants-list/restaurants-list';
import { RestaurantMenuComponent } from './components/restaurant-menu/restaurant-menu';
import { UserProfileComponent } from './components/user-profile/user-profile';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: '', component: OrderFormComponent, pathMatch: 'full' },
  { path: 'admin', component: AdminDashboardComponent },
  { path: 'admin-new', component: AdminEnhancedComponent },
  { path: 'profile', component: UserProfileComponent },
  { path: 'restaurants', component: RestaurantsListComponent },
  { path: 'menu/:id', component: RestaurantMenuComponent }
];
