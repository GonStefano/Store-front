import { Component, inject, OnInit, signal } from '@angular/core';
import { Sale } from '../../services/sale';
import { SaleResponse } from '../../models/sale.model';
import { PageMetadata } from '../../models/page.model';
import { Pagination } from '../../pagination/pagination/pagination';
import { AuthService } from '../../services/auth';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Modal } from '../../components/modal/modal';
import { LucideArrowDown, LucideArrowUp, LucideArrowUpDown, LucidePlus } from '@lucide/angular';

type CatalogSortField = 'saleDate' | 'customerName' | 'videogameTitles' | 'total';

@Component({
  imports: [Pagination, ReactiveFormsModule, Modal, LucidePlus, LucideArrowUp, LucideArrowDown, LucideArrowUpDown],
  selector: 'app-sales',
  templateUrl: './sales.html',
})
export class Sales implements OnInit{
  private saleService = inject(Sale);
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);

  sale = signal<SaleResponse[]>([]);
  pageInfo = signal<PageMetadata>({
    size:12,
    number:0,
    totalElements:0,
    totalPages:0
  });

  isFormModalOpen = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  sortFiel = signal<CatalogSortField>('saleDate');
  sortDir = signal<'asc' | 'desc'>('asc');

  saleForm = this.fb.nonNullable.group({
    customerId: [0, Validators.required, Validators.min(1)],
    videogamesId: this.fb.nonNullable.control<number[]>([],Validators.required),
  });

  readonly sortableColumns: readonly { field: CatalogSortField, label: string, alignRight?: boolean}[]
  = [
    { field: 'saleDate', label: 'Fecha de venta'},
    { field: 'customerName', label: 'Cliente'},
    { field: 'videogameTitles', label: 'Videojuegos'},
    { field: 'total', label: 'total'}
  ];

  toggleVideogame(gameId: number): void{
    const control = this.saleForm.controls.videogamesId;
    const current = control.value;
    const next = current.includes(gameId)
      ? current.filter((id) => id!== gameId) : [...current, gameId];

    control.setValue(next);
    control.markAsTouched();
  };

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

  openCreateModal(): void{
    if(!this.authService.isAdmin()) return;
    this.errorMessage.set(null);
    this.saleForm.reset({
      customerId:0,
      videogamesId:[]
    });
    this.isFormModalOpen.set(true);
  }

  closeFormModal(): void{
    this.isFormModalOpen.set(false);
  }

  onSubmit(): void{
    if(!this.authService.isAdmin() || this.saleForm.invalid) return;

    const payload = this.saleForm.getRawValue();

    this.saleService.createSale(payload).subscribe({
      next: () => {
        this.loadPage(this.pageInfo().number);
        this.closeFormModal()
      },
      error: (err) => this.errorMessage.set(err.error?.message || 'Error al crear la venta')
    });
  }
}
