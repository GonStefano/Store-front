import { Component, inject, signal } from '@angular/core';
import { VideogameService } from '../../services/videogame';
import { Videogame } from '../../models/videogame.model';

@Component({
  imports: [],
  selector: 'app-catalog',
  templateUrl: './catalog.html',
})
export class Catalog {
  private videogameService = inject(VideogameService);

  videogames = signal<Videogame[]>([]);

  ngOnInit(): void {
    this.videogameService.getAllVideoGames().subscribe({
      next: (data) => this.videogames.set(data),
      error: (err) => console.error('Error conectando con Spring Boot:',err)
    });
  }

}
