import { Component, computed, inject, numberAttribute, OnInit, signal } from '@angular/core';
import { Sale } from '../../services/sale';
import { SaleItemRequest, SaleResponse } from '../../models/sale.model';
import { PageMetadata } from '../../models/page.model';
import { Pagination } from '../../pagination/pagination/pagination';
import { AuthService } from '../../services/auth';
import { ReactiveFormsModule } from '@angular/forms';
import { Modal } from '../../components/modal/modal';
import { extractApiError } from '../../utils/http-error';
import { LucideArrowDown, LucideArrowUp, LucideArrowUpDown, LucideMinus, LucidePlus } from '@lucide/angular';
import { VideogameResponse } from '../../models/videogame.model';
import { VideogameService } from '../../services/videogame';
import { Customer } from '../../services/customer';
import { CustomerResponse } from '../../models/customer.model';

type SaleSortField = 'saleDate' | 'total';

@Component({
  imports: [Pagination, ReactiveFormsModule, Modal, LucidePlus, LucideArrowUp, LucideArrowDown, LucideArrowUpDown, LucideMinus],
  selector: 'app-sales',
  templateUrl: './sales.html',
})
export class Sales implements OnInit{
  private saleService = inject(Sale);
  private videogameService = inject(VideogameService);
  private customerService = inject(Customer);
  authService = inject(AuthService);

  avaibleCustomers = signal<CustomerResponse[]>([]);
  selectedCustomerId = signal<number | null>(null);
  sale = signal<SaleResponse[]>([]);
  availableGames = signal<VideogameResponse[]>([]);
  cartItems = signal<SaleItemRequest[]>([]);

  pageInfo = signal<PageMetadata>({
    size:12,
    number:0,
    totalElements:0,
    totalPages:0
  });

  isFormModalOpen = signal<boolean>(false);
  isSubmitting = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  sortField = signal<SaleSortField>('saleDate');
  sortDir = signal<'asc' | 'desc'>('asc');

  totalUnits = computed(() =>
    this.cartItems().reduce((sum, item) =>  sum + item.quantity, 0)
  );

  estimatedTotal = computed(() => {
    const priceById = new Map(this.availableGames().map((g) => [g.id, g.price]));
    return this.cartItems().reduce((sum,items) => sum + (priceById.get(items.videogameId) ?? 0) * items. quantity,0
    );
  });

  ngOnInit(): void {
    this.loadPage(0);
  }

  loadPage(page: number): void{
    this.saleService.getAllSales({ page, size: this.pageInfo().size, sort: `${this.sortField()},${this.sortDir()}`})
      .subscribe({
        next: (res) => {
          this.sale.set(res.content);
          this.pageInfo.set(res.page);
        },
        error: (err) => console.error('Error conectando con Spring Boot:',err)
      });
  }

  toggleSort(field: SaleSortField): void{
    if (this.sortField() === field) {
      this.sortDir.update((dir) => (dir === 'asc' ? 'desc' : 'asc'));
    } else{
      this.sortField.set(field);
      this.sortDir.set('asc');
    }
    this.loadPage(0);
  }

  openCreateModal(): void{
    if(!this.authService.isLoggedIn()) return;
    this.errorMessage.set(null);
    this.cartItems.set([]);
    this.selectedCustomerId.set(null);

    this.videogameService.getAllVideogames({ page: 0, size:100}).subscribe({
      next: (res) => this.availableGames.set(res.content),
      error: (err) => this.errorMessage.set(extractApiError(err, 'No se pudo cargar el catálogo de juegos.'))
    });

    this.customerService.gelAllCustomer({ page: 0, size: 100 }).subscribe({
      next: (res) =>  this.avaibleCustomers.set(res.content),
      error: (err) => this.errorMessage.set(extractApiError(err, 'No se pudo cargar la lista de clientes.'))
    });
    this.isFormModalOpen.set(true);
  }

  closeFormModal(): void{
    this.isFormModalOpen.set(false);
    this.cartItems.set([]);
    this.selectedCustomerId.set(null);
  }

  onCustomerChange(event: Event): void{
    const value = (event.target as HTMLSelectElement).value;
    this.selectedCustomerId.set(value ? Number(value) : null);
  }

  getQuantity(videogameId: number): number{
    return this.cartItems().find((i) => i.videogameId === videogameId)?.quantity ?? 0;
  }

  changeQuantity(game: VideogameResponse, delta: number): void{
    this.cartItems.update((items) => {
      const existing = items.find((i) => i.videogameId === game.id);
      const nextQty = (existing?.quantity ?? 0)+delta;

      if(nextQty <= 0){
        return items.filter((i) => i.videogameId !== game.id);
      }

      if(nextQty > game.stock){
        return items;
      }

      if(existing) {
        return items.map((i) => i.videogameId === game.id ? {...i, quantity: nextQty} : i
        );
      }
      return[...items, { videogameId: game.id, quantity: nextQty}];
    });
  }

  onSubmit(): void{
    const idCustomer = this.selectedCustomerId();
    if(!this.authService.isLoggedIn() || idCustomer === null || this.cartItems().length === 0) return;

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    this.saleService.createSale({ idCustomer,  items: this.cartItems() }).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.loadPage(0);
        this.closeFormModal();
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(extractApiError(err, 'Error al registrar la venta.'));
      }
    });
  }
}
