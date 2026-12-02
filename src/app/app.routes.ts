import { Routes } from '@angular/router';
import { Catalog } from './pages/catalog/catalog';
import { Login } from './pages/login/login';
import { MainLayout } from './layouts/main-layout/main-layout';
import { MenuMeta } from './models/menu.model';
import { LucideAppWindowMac, LucideBuilding, LucideLayoutGrid, LucidePackage, LucideShoppingBag, LucideUsers } from '@lucide/angular';
import { Sale } from './services/sale';
import { Developer } from './services/developer';
import { adminGuard, authGuard } from './guards/auth.guard';
import { Customer } from './services/customer';
import { Admin } from './services/admin';


export const routes: Routes = [
    { path: 'login', component: Login },
    {
      path: '',
      component: MainLayout,
      children: [
        { path: '', redirectTo: 'catalog', pathMatch: 'full' },
        {
          path: 'catalog',
          component: Catalog,
          data: {
            menu: {
              label: 'Catálogo',
              section: 'Tienda',
              order: 1,
              icon: LucideLayoutGrid,
            } satisfies MenuMeta
          }
        },
        {
          path: 'sales',
          component: Sale,
          data: {
            menu: {
              label: 'Catálogo',
              section: 'Tienda',
              order: 1,
              icon: LucideShoppingBag
            } satisfies MenuMeta
          }
        },
        {
          path: 'customers',
          component: Customer,
          canActivate: [authGuard],
          data: {
            menu: {
              label: 'Clientes',
              section: 'Gestión',
              order: 3,
              requiresAuth: true,
              icon: LucideUsers
            } satisfies MenuMeta
          }
        },
        {
          path: 'developers',
          component: Developer,
          canActivate: [authGuard],
          data: {
            menu: {
              label: 'Desarrolladoras',
              section: 'Gestión',
              order: 4,
              requiresAuth: true,
              icon: LucideBuilding
            } satisfies MenuMeta
          }
        },
        {
          path: 'admin',
          component: Admin,
          canActivate: [adminGuard],
          data: {
            menu: {
              label: 'Inventario',
              section: 'Gestión',
              order: 5,
              requiresAuth: true,
              adminOnly: true,
              icon: LucideAppWindowMac
            } satisfies MenuMeta
          }
        }
      ]
    },
    { path: '**',redirectTo: 'catalog'}
];
