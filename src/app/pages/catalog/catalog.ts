import { Component, inject, OnInit, signal } from '@angular/core';
import { VideogameService } from '../../services/videogame';
import { VideogameResponse } from '../../models/videogame.model';
import { PageMetadata } from '../../models/page.model';
import { Pagination } from '../../pagination/pagination/pagination';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { Developer } from '../../services/developer';
import { DeveloperResponse } from '../../models/developer.model';
import { Modal } from '../../components/modal/modal';
import { extractApiError } from '../../utils/http-error';
import { LucideArrowDown, LucideArrowUp, LucideArrowUpDown, LucidePencil, LucidePlus, LucideTrash } from '@lucide/angular';

type CatalogSortField = 'title' | 'platform' | 'category' | 'stock' | 'price';

@Component({
  imports: [
    Pagination,
    ReactiveFormsModule,
    Modal,
    LucidePlus,
    LucideTrash,
    LucidePencil,
    LucideArrowUp,
    LucideArrowDown,
    LucideArrowUpDown,
  ],
  selector: 'app-catalog',
  templateUrl: './catalog.html',
})
export class Catalog implements OnInit{
  private videogameService = inject(VideogameService);
  private developerService = inject(Developer);
  private fb = inject(FormBuilder);
  authService = inject(AuthService);

  videogames = signal<VideogameResponse[]>([]);
  developers = signal<DeveloperResponse[]>([]);
  pageInfo = signal<PageMetadata>({
    size: 12,
    number:0,
    totalElements: 0,
    totalPages: 0
  });

  isFormModalOpen = signal<boolean>(false);
  editingId = signal<number | null>(null);
  gameToDelete = signal<VideogameResponse | null>(null);
  errorMessage = signal<string | null>(null);
  sortField = signal<CatalogSortField>('title');
  sortDir = signal<'asc' | 'desc'>('asc');

  readonly sortableColumns: readonly { field: CatalogSortField; label: string; alignRight?: boolean }[] = [
    { field: 'title', label: 'Título' },
    { field: 'platform', label: 'Plataforma' },
    { field: 'category', label: 'Género' },
    { field: 'stock', label: 'Estado' },
    { field: 'price', label: 'Precio', alignRight: true },
  ];

  gameForm = this.fb.nonNullable.group({
    title: ['', Validators.required],
    platform: ['PlayStation 5', Validators.required],
    category: ['', Validators.required],
    price: [0.01, [Validators.required, Validators.min(0.01)]],
    stock: [1, [Validators.required, Validators.min(0)]],
    releaseDate: ['', Validators.required],
    developerId: [0, [Validators.required, Validators.min(1)]]
  });

  ngOnInit(): void {
    this.loadPage(0);
    if(this.authService.isLoggedIn()){
      this.developerService.getAllDevelopers({ page:0, size: 100 }).subscribe({
        next: (res) => {
          this.developers.set(res.content);
        },
        error: (err) => console.error('Error conectando con Spring Boot:', err)
      })
    }
  }

  loadPage(page: number): void{
    this.videogameService
    .getAllVideogames({
      page,
      size: this.pageInfo().size,
      sort: `${this.sortField()},${this.sortDir()}`
    })
    .subscribe({
      next: (res) => {
        this.videogames.set(res.content);
        this.pageInfo.set(res.page);
      },
      error: (err) => console.error('Error conectando con Spring Boot:', err)
    });
  }

  toggleSort(field: CatalogSortField): void {
    if (this.sortField() === field) {
      this.sortDir.update((dir) => (dir === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortField.set(field);
      this.sortDir.set('asc');
    }
    this.loadPage(0);
  }

  openCreateModal(): void{
    if (!this.authService.isLoggedIn()) return;
    this.editingId.set(null);
    this.errorMessage.set(null);
    this.gameForm.reset({
      title: '',
      platform: 'PlayStation 5',
      category: '',
      price: 0.01,
      stock: 1,
      releaseDate: '',
      developerId: 0
    });
    this.isFormModalOpen.set(true);
  }

  openEditModal(game: VideogameResponse): void{
    if (!this.authService.isLoggedIn()) return;
    this.editingId.set(game.id);
    this.errorMessage.set(null);

    const matchedDev = this.developers().find(d => d.name === game.developerName);

    this.gameForm.patchValue({
      title: game.title,
      platform: game.platform,
      category: game.category,
      price: game.price,
      stock: game.stock,
      releaseDate: game.releaseDate,
      developerId:matchedDev?.id ?? 0
    });
    this.isFormModalOpen.set(true);
  }

  closeFormModal(): void{
    this.isFormModalOpen.set(false);
    this.editingId.set(null);
  }

  onSubmit(): void{
    if (!this.authService.isLoggedIn() || this.gameForm.invalid) return;

    const payload = this.gameForm.getRawValue();
    const id = this.editingId();

    if(id === null) {
      this.videogameService.createVideogames(payload).subscribe({
        next: () => {
          this.loadPage(this.pageInfo().number);
          this.closeFormModal();
        },
        error: (err) => this.errorMessage.set(extractApiError(err, 'Error al crear el videojuego.'))
      });
    } else {
      this.videogameService.updateVideogame(id, payload).subscribe({
        next: () => {
          this.loadPage(this.pageInfo().number);
          this.closeFormModal();
        },
        error: (err) => this.errorMessage.set(extractApiError(err, 'Error al actualizar el videojuego.'))
      });
    }
  }

  askDelete(game: VideogameResponse): void{
    if (!this.authService.isAdmin()) return;
    this.errorMessage.set(null);
    this.gameToDelete.set(game);
  }

  confirmDelete(): void{
    if (!this.authService.isAdmin()) return;
    const target = this.gameToDelete();
    if(!target) return;

    this.videogameService.deleteVideogame(target.id).subscribe({
      next: () => {
        const nextPage = this.videogames().length === 1 && this.pageInfo().number > 0
          ? this.pageInfo().number - 1
          : this.pageInfo().number;
        this.loadPage(nextPage);
        this.gameToDelete.set(null);
      },
      error: (err) => {
        this.errorMessage.set(extractApiError(err, 'No se puede eliminar este juego porque tiene ventas asociadas.'));
      }
    });
  }
}
