import { Routes } from '@angular/router';
import { Catalog } from './pages/catalog/catalog';
import { Login } from './pages/login/login';


export const routes: Routes = [
    { path: '', redirectTo: 'catalog', pathMatch: 'full' },
    { path: 'catalog', component: Catalog },
    { path: 'login', component: Login },
    { path: '**',redirectTo: 'catalog'}
];
