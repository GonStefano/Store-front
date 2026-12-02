import { Component, inject, OnInit, signal } from '@angular/core';
import { VideogameService } from '../../services/videogame';
import { VideogameResponse } from '../../models/videogame.model';
import { PageMetadata } from '../../models/page.model';
import { Pagination } from '../../pagination/pagination/pagination';

@Component({
  imports: [Pagination],
  selector: 'app-catalog',
  templateUrl: './catalog.html',
})
export class Catalog implements OnInit{
  private videogameService = inject(VideogameService);

  videogames = signal<VideogameResponse[]>([]);
  pageInfo = signal<PageMetadata>({
    size: 12,
    number:0,
    totalElements: 0,
    totalPages: 0
  })

  ngOnInit(): void {
    this.loadPage(0);
  }

  loadPage(page: number): void{
    this.videogameService
    .getAllVideogames({ page, size: this.pageInfo().size})
    .subscribe({
      next: (res) => {
        this.videogames.set(res.content);
        this.pageInfo.set(res.page);
      },
      error: (err) => console.error('Error conectando con Spring Boot:', err)
    });
  }
}
