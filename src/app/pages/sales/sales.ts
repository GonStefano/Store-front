import { Component, inject, OnInit, signal } from '@angular/core';
import { Sale } from '../../services/sale';
import { SaleResponse } from '../../models/sale.model';
import { PageMetadata } from '../../models/page.model';
import { Pagination } from '../../pagination/pagination/pagination';

@Component({
  imports: [Pagination],
  selector: 'app-sales',
  templateUrl: './sales.html',
})
export class Sales implements OnInit{

  private saleService = inject(Sale);

  sale = signal<SaleResponse[]>([]);
  pageInfo = signal<PageMetadata>({
    size:12,
    number:0,
    totalElements:0,
    totalPages:0
  });

  ngOnInit(): void {
    this.loadPage(0);
  }

  loadPage(page: number): void{
    this.saleService.getAllSales({ page, size: this.pageInfo().size })
      .subscribe({
        next: (res) => {
          this.sale.set(res.content);
          this.pageInfo.set(res.page);
        },
        error: (err) => console.error('Error conectando con Spring Boot:',err)
      });
  }
}
