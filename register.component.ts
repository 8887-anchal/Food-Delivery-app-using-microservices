import { Component } from '@angular/core';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html'
})
export class RegisterComponent {
  errorMessage: string = '';
  successMessage: string = '';

  constructor(private authService: AuthService) {}

  onSubmit(formValues: any) {
    this.errorMessage = '';
    this.successMessage = '';

    this.authService.register(formValues).subscribe({
      next: (response) => {
        this.successMessage = 'Registration successful! You can now log in.';
      },
      error: (err) => {
        if (err.status === 409) {
          this.errorMessage = 'This email or username is already registered. Please use another one or log in.';
        } else {
          this.errorMessage = 'An unexpected error occurred. Please try again later.';
        }
        console.error('Registration failed:', err);
      }
    });
  }
}
