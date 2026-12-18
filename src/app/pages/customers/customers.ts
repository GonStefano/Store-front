import { Component, inject, OnInit, signal } from '@angular/core';
import { Customer } from '../../services/customer';
import { CustomerResponse } from '../../models/customer.model';
import { PageMetadata } from '../../models/page.model';
import { Pagination } from '../../pagination/pagination/pagination';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth';

import { Modal } from '../../components/modal/modal';
import { extractApiError } from '../../utils/http-error';
import { LucideArrowDown, LucideArrowUp, LucideArrowUpDown, LucidePencil, LucidePlus, LucideTrash } from '@lucide/angular';

type CustomerSortField = 'name' | 'email' | 'phoneNumber' | 'registrationDate';

@Component({
  imports: [Pagination, ReactiveFormsModule , Modal, LucidePlus, LucideTrash, LucidePencil, LucideArrowUp, LucideArrowDown, LucideArrowUpDown],
  selector: 'app-customers',
  templateUrl: './customers.html',
})
export class Customers implements OnInit{
  private customerService= inject(Customer);
  private fb = inject(FormBuilder);
  authService = inject(AuthService);

  customer = signal<CustomerResponse[]>([]);
  pageInfo = signal<PageMetadata>({
    size:12,
    number:0,
    totalElements:0,
    totalPages:0
  })

  isFormModalOpen = signal<boolean>(false);
  editingId= signal<number | null>(null);
  customerToDelete = signal<CustomerResponse | null>(null);
  errorMessage = signal<string | null>(null);
  sortField = signal<CustomerSortField>('name');
  sortDir = signal<'asc' | 'desc'>('asc');

  readonly sortableColumns: readonly {  field: CustomerSortField; label: string; alignRight?: boolean}[]
  = [
    { field: 'name', label: 'Nombre'},
    { field: 'email', label: 'Correo electronico'},
    { field: 'phoneNumber', label: 'Telefono'},
    { field: 'registrationDate', label: 'Fecha de registro'}
  ];

  customerForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['',  [Validators.required, Validators.email]],
    phoneNumber: ['', Validators.required]
  })
  
  ngOnInit(): void {
    this.loadPage(0);
  }

  loadPage(page: number): void{
    this.customerService.gelAllCustomer({ page, size: this.pageInfo().size, sort: `${this.sortField()},${this.sortDir()}` })
      .subscribe({
        next: (res) => {
          this.customer.set(res.content);
          this.pageInfo.set(res.page);
        },
        error: (err) => console.error('Error conectando con Spring Boot:',err)
      });
  }

  toggleSort(field: CustomerSortField): void{
    if(this.sortField() === field){
      this.sortDir.update((dir) => (dir === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortField.set(field);
      this.sortDir.set('asc');
    }
    this.loadPage(0);
  }

  openCreateModal(): void{
    if(!this.authService.isLoggedIn()) return;
    this.editingId.set(null);
    this.errorMessage.set(null);
    this.customerForm.reset({
      name: '',
      email: '',
      phoneNumber: ''
    });
    this.isFormModalOpen.set(true);
  }

  openEditModal(customer: CustomerResponse): void{
    if(!this.authService.isLoggedIn()) return;
    this.editingId.set(customer.id);
    this.errorMessage.set(null);

    this.customerForm.patchValue({
      name: customer.name,
      email: customer.email,
      phoneNumber: customer.phoneNumber
    });
    this.isFormModalOpen.set(true);
  }

  closeFormModal():void{
    this.isFormModalOpen.set(false);
    this.editingId.set(null);
  }

  onSubmit(): void{
    if(!this.authService.isLoggedIn() || this.customerForm.invalid) return;

    const payload = this.customerForm.getRawValue();
    const id = this.editingId();

    if(id === null){
      this.customerService.createCustomer(payload).subscribe({
        next: () => {
          this.loadPage(this.pageInfo().number);
          this.closeFormModal();
        },
        error: (err) => this.errorMessage.set(extractApiError(err, 'Error al crear un cliente.'))
      });
    } else {
      this.customerService.updateCustomer(id,payload).subscribe({
        next: () => {
          this.loadPage(this.pageInfo().number);
          this.closeFormModal();
        },
        error: (err) => this.errorMessage.set(extractApiError(err, 'Error al actualizar el cliente.'))
      });
    }
  }

  askDelete(customer: CustomerResponse): void{
    if(!this.authService.isAdmin()) return;
    this.errorMessage.set(null);
    this.customerToDelete.set(customer);
  }

  confirmDelete(): void{
    if(!this.authService.isAdmin()) return;
    const target = this.customerToDelete();
    if(!target) return;

    this.customerService.deleteCustomer(target.id).subscribe({
      next: () => {
        const nextPage = this.customer().length === 1 && this.pageInfo().number > 0
          ? this.pageInfo().number - 1
          : this.pageInfo().number;
        this.loadPage(nextPage);
        this.customerToDelete.set(null);
      },
      error: (err) => this.errorMessage.set(extractApiError(err, 'No se puede eliminar este cliente.'))
    });
  }
}
