import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { UserService } from './services/user.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  currentUser = this.userService.getCurrentUser();

  constructor(private userService: UserService, private router: Router) {
    this.userService.currentUser$.subscribe(user => this.currentUser = user);
  }

  logout(): void {
    this.userService.logout();
    this.router.navigate(['/']);
  }
}
