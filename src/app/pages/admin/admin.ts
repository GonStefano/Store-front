import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideAppWindowMac,
  LucideArrowDown,
  LucideArrowUp,
  LucideArrowUpDown,
  LucideLayoutGrid,
  LucidePiggyBank,
  LucidePlus,
  LucideTrash,
  LucideUsers,
} from '@lucide/angular';
import { Modal } from '../../components/modal/modal';
import { Pagination } from '../../pagination/pagination/pagination';
import { UserResponse } from '../../models/auth.model';
import { PageMetadata } from '../../models/page.model';
import { VideogameResponse } from '../../models/videogame.model';
import { AdminService } from '../../services/admin';
import { AuthService } from '../../services/auth';
import { VideogameService } from '../../services/videogame';
import { extractApiError } from '../../utils/http-error';

type StaffSortField = 'username' | 'rol';

@Component({
  imports: [
    ReactiveFormsModule,
    Modal,
    Pagination,
    LucidePlus,
    LucideTrash,
    LucideArrowUp,
    LucideArrowDown,
    LucideArrowUpDown,
    LucideLayoutGrid,
    LucideAppWindowMac,
    LucidePiggyBank,
    LucideUsers,
  ],
  selector: 'app-admin',
  templateUrl: './admin.html',
})
export class Admin implements OnInit {
  private adminService = inject(AdminService);
  private videogameService = inject(VideogameService);
  private fb = inject(FormBuilder);
  readonly authService = inject(AuthService);

  staff = signal<UserResponse[]>([]);
  catalogGames = signal<VideogameResponse[]>([]);
  outOfStockGames = signal<VideogameResponse[]>([]);
  totalTitles = signal<number>(0);
  outOfStockCount = signal<number>(0);

  pageInfo = signal<PageMetadata>({
    size: 12,
    number: 0,
    totalElements: 0,
    totalPages: 0,
  });

  isFormModalOpen = signal<boolean>(false);
  isSubmitting = signal<boolean>(false);
  userToDelete = signal<UserResponse | null>(null);
  errorMessage = signal<string | null>(null);

  sortField = signal<StaffSortField>('username');
  sortDir = signal<'asc' | 'desc'>('asc');

  readonly sortableColumns: readonly { field: StaffSortField; label: string }[] = [
    { field: 'username', label: 'Usuario' },
    { field: 'rol', label: 'Rol' },
  ];

  totalUnitsInStock = computed(() =>
    this.catalogGames().reduce((sum, game) => sum + game.stock, 0)
  );

  inventoryValue = computed(() =>
    this.catalogGames().reduce((sum, game) => sum + game.price * game.stock, 0)
  );

  staffForm = this.fb.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    rol: ['EMPLOYEE' as 'ADMIN' | 'EMPLOYEE', Validators.required],
  });

  ngOnInit(): void {
    this.loadKpis();
    this.loadStaffPage(0);
  }

  loadKpis(): void {
    this.videogameService.getAllVideogames({ page: 0, size: 100 }).subscribe({
      next: (res) => {
        this.catalogGames.set(res.content);
        this.totalTitles.set(res.page.totalElements);
      },
      error: (err) => console.error('Error cargando métricas de catálogo:', err),
    });

    this.videogameService.getOutOfStock({ page: 0, size: 100 }).subscribe({
      next: (res) => {
        this.outOfStockGames.set(res.content);
        this.outOfStockCount.set(res.page.totalElements);
      },
      error: (err) => console.error('Error cargando juegos sin stock:', err),
    });
  }

  loadStaffPage(page: number): void {
    this.adminService
      .getStaffUsers({
        page,
        size: this.pageInfo().size,
        sort: `${this.sortField()},${this.sortDir()}`,
      })
      .subscribe({
        next: (res) => {
          this.staff.set(res.content);
          this.pageInfo.set(res.page);
        },
        error: (err) => console.error('Error cargando equipo de tienda:', err),
      });
  }

  toggleSort(field: StaffSortField): void {
    if (this.sortField() === field) {
      this.sortDir.update((dir) => (dir === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortField.set(field);
      this.sortDir.set('asc');
    }
    this.loadStaffPage(0);
  }

  isCurrentUser(user: UserResponse): boolean {
    return this.authService.currentUser()?.username === user.username;
  }

  getInitials(username: string): string {
    return username.slice(0, 2).toUpperCase();
  }

  openCreateModal(): void {
    this.errorMessage.set(null);
    this.staffForm.reset({
      username: '',
      password: '',
      rol: 'EMPLOYEE',
    });
    this.isFormModalOpen.set(true);
  }

  closeFormModal(): void {
    this.isFormModalOpen.set(false);
    this.errorMessage.set(null);
  }

  onSubmit(): void {
    if (this.staffForm.invalid || this.isSubmitting()) return;

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    this.adminService.createEmployee(this.staffForm.getRawValue()).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.closeFormModal();
        this.loadStaffPage(this.pageInfo().number);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(extractApiError(err, 'No se pudo crear la cuenta de empleado.'));
      },
    });
  }

  askDelete(user: UserResponse): void {
    if (this.isCurrentUser(user)) return;
    this.errorMessage.set(null);
    this.userToDelete.set(user);
  }

  closeDeleteModal(): void {
    this.userToDelete.set(null);
    this.errorMessage.set(null);
  }

  confirmDelete(): void {
    const target = this.userToDelete();
    if (!target || this.isCurrentUser(target)) return;

    this.adminService.deleteEmployee(target.id).subscribe({
      next: () => {
        this.closeDeleteModal();
        const nextPage =
          this.staff().length === 1 && this.pageInfo().number > 0
            ? this.pageInfo().number - 1
            : this.pageInfo().number;
        this.loadStaffPage(nextPage);
      },
      error: (err) => {
        this.errorMessage.set(extractApiError(err, 'No se pudo eliminar el usuario.'));
      },
    });
  }
}
