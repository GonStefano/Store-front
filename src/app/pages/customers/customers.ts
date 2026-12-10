import { Component, inject, OnInit, signal } from '@angular/core';
import { Customer } from '../../services/customer';
import { CustomerRequest, CustomerResponse } from '../../models/customer.model';
import { PageMetadata } from '../../models/page.model';
import { Pagination } from '../../pagination/pagination/pagination';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth';

import { Modal } from '../../components/modal/modal';
import { LucidePencil, LucidePlus, LucideTrash } from '@lucide/angular';

@Component({
  imports: [Pagination, ReactiveFormsModule , Modal, LucidePlus, LucideTrash, LucidePencil],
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

  customerForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['',  Validators.required],
    phoneNumber: ['', Validators.required]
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

  openCreateModal(): void{
    if(!this.authService.isAdmin()) return;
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
    if(!this.authService.isAdmin()) return;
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
    if(!this.authService.isAdmin() || this.customerForm.invalid) return;

    const payload = this.customerForm.getRawValue();
    const id = this.editingId();

    if(id === null){
      this.customerService.createCustomer(payload).subscribe({
        next: () => {
          this.loadPage(this.pageInfo().number);
          this.closeFormModal();
        },
        error: (err) => this.errorMessage.set(err.error?.message || 'Error al crear un cliente.')
      });
    } else {
      this.customerService.updateCustomer(id,payload).subscribe({
        next: () => {
          this.loadPage(this.pageInfo().number);
          this.closeFormModal();
        },
        error: (err) => this.errorMessage.set(err.error?.message || 'Error al actualizar el cliente.')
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
        this.customer.update(list => list.filter(g => g.id !== target.id));
        this.customerToDelete.set(null);
      },
      error: (err) => this.errorMessage.set(err.error?.message || 'No se puede eliminar este cliente')
    });
  }
}
