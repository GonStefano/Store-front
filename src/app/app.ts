import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth';

@Component({
  imports: [RouterOutlet, RouterLink],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App{
  authService = inject(AuthService);
  private router = inject(Router);

  onLogout(): void{
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
