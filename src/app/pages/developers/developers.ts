import { Component, inject, OnInit, signal } from '@angular/core';
import { DeveloperResponse } from '../../models/developer.model';
import { PageMetadata } from '../../models/page.model';
import { Developer } from '../../services/developer';
import { Pagination } from '../../pagination/pagination/pagination';

@Component({
  imports: [Pagination],
  selector: 'app-developers',
  templateUrl: './developers.html',
})
export class Developers implements OnInit{
  private developerService = inject(Developer);

  developers = signal<DeveloperResponse[]>([]);
  pageInfo = signal<PageMetadata>({
    size: 12,
    number: 0,
    totalElements: 0,
    totalPages: 0
  })

  ngOnInit(): void {
    this.loadPage(0);
  }

  loadPage(page: number): void{
    this.developerService
      .getAllDevelopers({ page, size: this.pageInfo().size})
      .subscribe({
        next: (res) => {
          this.developers.set(res.content);
          this.pageInfo.set(res.page);
        }
      })
  }

}
