import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="auth-wrapper">
      <div class="auth-card">
        <div class="auth-header">
          <span class="auth-badge">Fast Delivery</span>
          <h1>🍕 Food Delivery</h1>
          <h2>{{ isRegister ? 'Create Account' : 'Welcome Back' }}</h2>
          <p class="auth-subtitle">Securely order from your favorite restaurants.</p>
        </div>
        <div class="feature-row">
          <span class="feature-pill">Secure</span>
          <span class="feature-pill">Quick checkout</span>
          <span class="feature-pill">Live orders</span>
        </div>

        <div class="form-group" *ngIf="isRegister">
          <label>Full Name</label>
          <input type="text" [(ngModel)]="name" name="name" placeholder="John Doe" class="form-input">
        </div>

        <div class="form-group">
          <label>Email</label>
          <input type="email" [(ngModel)]="email" name="email" placeholder="you@example.com" class="form-input">
        </div>

        <div class="form-group" *ngIf="isRegister">
          <label>Phone Number</label>
          <input type="tel" [(ngModel)]="phone" name="phone" placeholder="1234567890" class="form-input">
        </div>

        <div class="form-group" *ngIf="isRegister">
          <label>Delivery Address</label>
          <input type="text" [(ngModel)]="address" name="address" placeholder="123 Main St" class="form-input">
        </div>

        <div class="form-group">
          <label>Password</label>
          <input type="password" [(ngModel)]="password" name="password" placeholder="••••••••" class="form-input">
        </div>

        <label class="checkbox" *ngIf="!isRegister">
          <input type="checkbox" [(ngModel)]="rememberMe" /> Remember me
        </label>

        <p class="error" *ngIf="errorMsg">{{ errorMsg }}</p>

        <button class="btn-primary" (click)="submit()" [disabled]="loading">
          {{ loading ? 'Please wait...' : (isRegister ? 'Register' : 'Login') }}
        </button>

        <p class="notes">You will be redirected to the homepage after successful login.</p>

        <p class="switch-link">
          {{ isRegister ? 'Already have an account?' : "Don't have an account?" }}
          <a (click)="toggleMode()">{{ isRegister ? 'Login' : 'Register' }}</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrapper { display:flex; justify-content:center; align-items:center; min-height:100vh; background:linear-gradient(135deg,#f5f7fa,#c3cfe2); padding:1rem; box-sizing:border-box; }
    .auth-card { background:white; border-radius:1.5rem; padding:2.5rem; width:min(100%,480px); box-shadow:0 24px 70px rgba(15,23,42,0.12); box-sizing:border-box; }
    .auth-header { text-align:center; margin-bottom:1.25rem; }
    .auth-badge { display:inline-flex; padding:.35rem .9rem; border-radius:999px; background:#fef2f2; color:#b91c1c; font-size:.8rem; font-weight:700; margin-bottom:1rem; }
    .auth-header h1 { font-size:2.1rem; margin:0; }
    .auth-header h2 { font-size:1.4rem; color:#0f172a; margin:.75rem 0 0; }
    .auth-subtitle { margin:.85rem auto 0; color:#475569; font-size:.95rem; }
    .feature-row { display:flex; justify-content:center; gap:.75rem; flex-wrap:wrap; margin:1.5rem 0; }
    .feature-pill { color:#334155; background:#eef2ff; padding:.6rem 1rem; border-radius:999px; font-size:.8rem; font-weight:700; }
    .form-group { margin-bottom:1.25rem; text-align:left; }
    .form-group label { display:block; font-weight:700; margin-bottom:.5rem; color:#334155; font-size:.9rem; }
    .form-input { width:100%; padding:.9rem 1.1rem; border:2px solid #e0e0e0; border-radius:.85rem; font-size:1rem; box-sizing:border-box; transition:border-color 0.2s; }
    .form-input:focus { outline:none; border-color:#ff4757; }
    .checkbox { display:flex; align-items:center; gap:.6rem; font-size:.95rem; color:#475569; margin-bottom:1rem; }
    .checkbox input { width:1rem; height:1rem; accent-color:#ff4757; }
    .btn-primary { width:100%; padding:1rem; background:linear-gradient(135deg,#ff4757,#ff6b7a); color:white; border:none; border-radius:.85rem; font-size:1rem; font-weight:700; cursor:pointer; margin-top:.5rem; }
    .btn-primary:disabled { opacity:.6; cursor:not-allowed; }
    .notes { margin:.85rem 0 0; text-align:center; color:#64748b; font-size:.88rem; }
    .error { color:#b71c1c; text-align:center; margin:.5rem 0; font-weight:600; }
    .switch-link { text-align:center; margin-top:1rem; color:#475569; }
    .switch-link a { color:#ff4757; cursor:pointer; font-weight:700; margin-left:.25rem; }
    @media (max-width:540px) {
      .auth-card { padding:1.5rem; width:100%; border-radius:1.25rem; }
      .auth-header h1 { font-size:1.75rem; }
      .form-input { padding:0.85rem 1rem; }
      .btn-primary { padding:0.95rem; font-size:0.95rem; }
    }
  `]
})
export class LoginComponent {
  email = '';
  password = '';
  name = '';
  phone = '';
  address = '';
  errorMsg = '';
  loading = false;
  rememberMe = false;
  isRegister = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private userService: UserService
  ) {}

  toggleMode() {
    this.isRegister = !this.isRegister;
    this.errorMsg = '';
    this.name = '';
    this.phone = '';
    this.address = '';
  }

  submit() {
    this.errorMsg = '';
    const email = this.email.trim();
    const password = this.password.trim();

    if (!email || !password) {
      this.errorMsg = 'Please enter both email and password.';
      return;
    }

    const payload: any = { email, password };

    if (this.isRegister) {
      const name = this.name.trim();
      const phone = this.phone.trim();
      const address = this.address.trim();
      if (!name || !phone || !address) {
        this.errorMsg = 'Please fill out all fields (Name, Phone, and Address).';
        return;
      }
      payload.name = name;
      payload.phone = phone;
      payload.address = address;
      payload.role = 'USER';
    }

    this.loading = true;

    const request$ = this.isRegister
      ? this.authService.register(payload)
      : this.authService.login(payload);

    request$.subscribe({
      next: (res) => {
        const user = {
          id: res.id,
          email: res.email || email,
          name: res.name || this.name || email,
          phone: res.phone || this.phone || '',
          address: res.address || this.address || '',
          role: res.role || 'USER'
        };
        this.userService.setCurrentUser(user);
        localStorage.setItem('token', res.token);
        localStorage.setItem('userEmail', user.email);
        localStorage.setItem('userRole', user.role);
        this.loading = false;
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.errorMsg = err.error?.message || (this.isRegister ? 'Registration failed' : 'Invalid credentials');
        this.loading = false;
      }
    });
  }
}
