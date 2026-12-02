import { Component, inject, OnInit, signal } from '@angular/core';
import { Customer } from '../../services/customer';
import { CustomerResponse } from '../../models/customer.model';
import { PageMetadata } from '../../models/page.model';
import { Pagination } from '../../pagination/pagination/pagination';

@Component({
  imports: [Pagination],
  selector: 'app-customers',
  templateUrl: './customers.html',
})
export class Customers implements OnInit{
  private customerService= inject(Customer);

  customer = signal<CustomerResponse[]>([]);
  pageInfo = signal<PageMetadata>({
    size:12,
    number:0,
    totalElements:0,
    totalPages:0
  })
  
  ngOnInit(): void {
    this.loadPage(0);
  }

  loadPage(page: number): void{
    this.customerService.gelAllCustomer({ page, size: this.pageInfo().size })
      .subscribe({
        next: (res) => {
          this.customer.set(res.content);
          this.pageInfo.set(res.page);
        },
        error: (err) => console.error('Error conectando con Spring Boot:',err)
      });
  }

  
}
