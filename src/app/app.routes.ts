import { Routes } from '@angular/router';
import { Catalog } from './pages/catalog/catalog';
import { Login } from './pages/login/login';
import { MainLayout } from './layouts/main-layout/main-layout';
import { MenuMeta } from './models/menu.model';
import { LucideAppWindowMac, LucideBuilding, LucideLayoutGrid, LucideShoppingBag, LucideUsers } from '@lucide/angular';
import { Sales } from './pages/sales/sales';
import { Customers } from './pages/customers/customers';
import { adminGuard, authGuard } from './guards/auth.guard';
import { Developers } from './pages/developers/developers';
import { Admin } from './pages/admin/admin';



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
          component: Sales,
          canActivate: [authGuard],
          data: {
            menu: {
              label: 'Ventas',
              section: 'Tienda',
              order: 2,
              requiresAuth: true,
              icon: LucideShoppingBag
            } satisfies MenuMeta
          }
        },
        {
          path: 'customers',
          component: Customers,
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
          component: Developers,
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
              label: 'Administración',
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
