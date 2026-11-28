import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { VideogameService } from './services/videogame';
import { Videogame } from './models/videogame.model';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App  implements OnInit{
  private videogameService = inject(VideogameService);

  videogames = signal<Videogame[]>([]);

  ngOnInit(): void {
    this.videogameService.getAllVideoGames().subscribe({
      next: (data) => this.videogames.set(data),
      error: (err) => console.error('Error conectando con Spring Boot:',err)
    });
  }
}
