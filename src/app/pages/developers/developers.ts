import { Component, inject, OnInit, signal } from '@angular/core';
import { DeveloperResponse } from '../../models/developer.model';
import { PageMetadata } from '../../models/page.model';
import { Developer } from '../../services/developer';
import { Pagination } from '../../pagination/pagination/pagination';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Modal } from '../../components/modal/modal';
import { extractApiError } from '../../utils/http-error';
import { LucideArrowDown, LucideArrowUp, LucideArrowUpDown, LucidePencil, LucidePlus, LucideTrash } from '@lucide/angular';
import { AuthService } from '../../services/auth';

type DeveloperSortField = 'name' | 'country' | 'website'

@Component({
  imports: [Pagination, ReactiveFormsModule, Modal, LucidePlus, LucideTrash, LucidePencil, LucideArrowUp, LucideArrowDown, LucideArrowUpDown],
  selector: 'app-developers',
  templateUrl: './developers.html',
})
export class Developers implements OnInit{
  private developerService = inject(Developer);
  private fb = inject(FormBuilder);
  authService = inject(AuthService)

  developer = signal<DeveloperResponse[]>([]);
  pageInfo = signal<PageMetadata>({
    size: 12,
    number: 0,
    totalElements: 0,
    totalPages: 0
  });

  isFormModalOpen = signal<boolean>(false);
  editingId = signal<number | null>(null);
  developerToDelete = signal<DeveloperResponse | null>(null);
  errorMessage = signal<string | null>(null);
  sortField = signal<DeveloperSortField>('name');
  sortDir = signal<'asc' | 'desc'>('asc');

  readonly sortableColumns: readonly { field: DeveloperSortField, label: string, alignRight?:boolean}[] =
  [
    { field: 'name', label: 'Nombre'},
    { field: 'country', label: 'Pais'},
    { field: 'website', label: 'Sitio web'}
  ];

  developerForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    country: ['', Validators.required],
    website: ['']
  });

  ngOnInit(): void {
    this.loadPage(0);
  }

  loadPage(page: number): void{
    this.developerService
      .getAllDevelopers({ page, size: this.pageInfo().size, sort: `${this.sortField()},${this.sortDir()}`})
      .subscribe({
        next: (res) => {
          this.developer.set(res.content);
          this.pageInfo.set(res.page);
        },
        error: (err) => console.error('Error conectando con Spring Boot:', err)
      })
  }

  toggleSort(field: DeveloperSortField): void{
    if(this.sortField() === field){
      this.sortDir.update((dir) => (dir === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortField.set(field);
      this.sortDir.set('asc');
    }
    this.loadPage(0)
  }

  openCreateModal(): void{
    if(!this.authService.isLoggedIn()) return;
    this.editingId.set(null);
    this.errorMessage.set(null);
    this.developerForm.reset({
      name: '',
      country: '',
      website: ''
    });
    this.isFormModalOpen.set(true);
  }

  openEditModal(developer:DeveloperResponse): void{
    if(!this.authService.isLoggedIn()) return;
    this.editingId.set(developer.id);
    this.errorMessage.set(null);
    this.developerForm.patchValue({
      name: developer.name,
      country: developer.country,
      website: developer.website
    });

    this.isFormModalOpen.set(true);
  }

  closeFormModal(): void{
    this.isFormModalOpen.set(false);
    this.editingId.set(null);
  }

  onSubmit(): void{
    if(!this.authService.isLoggedIn() || this.developerForm.invalid) return;

    const payload = this.developerForm.getRawValue();
    const id = this.editingId();

    if(id === null){
      this.developerService.createDeveloper(payload).subscribe({
        next: () =>{
          this.loadPage(this.pageInfo().number);
          this.closeFormModal();
        },
        error: (err) => this.errorMessage.set(extractApiError(err, 'Error al crear la desarrolladora.'))
      });
    }else {
      this.developerService.updateDeveloper(id,payload).subscribe({
        next: () =>{
          this.loadPage(this.pageInfo().number);
          this.closeFormModal();
        },
        error: (err) => this.errorMessage.set(extractApiError(err, 'Error al actualizar la desarrolladora.'))
      });
    }
  }

  askDelete(dev: DeveloperResponse): void{
    if (!this.authService.isAdmin()) return;
    this.errorMessage.set(null);
    this.developerToDelete.set(dev);
  }

  confirmDelete(): void{
    if(!this.authService.isAdmin()) return;
    const target =  this.developerToDelete();
    if(!target) return;

    this.developerService.deleteDeveloper(target.id).subscribe({
      next: () => {
        const nextPage = this.developer().length === 1 && this.pageInfo().number > 0
          ? this.pageInfo().number - 1
          : this.pageInfo().number;
        this.loadPage(nextPage);
        this.developerToDelete.set(null);
      },
      error: (err) => this.errorMessage.set(extractApiError(err, 'No se pudo eliminar la desarrolladora.'))
    });
  }

}
