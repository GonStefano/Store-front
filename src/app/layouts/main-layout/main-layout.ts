import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth';
import { MenuMeta, SidebarItem } from '../../models/menu.model';
import { LucideDynamicIcon, LucideLogOut } from '@lucide/angular';

@Component({
  imports: [RouterLink, RouterOutlet, RouterLinkActive, LucideDynamicIcon, LucideLogOut],
  selector: 'app-main-layout',
  templateUrl: './main-layout.html',
})
export class MainLayout {
  authService = inject(AuthService);
  private router = inject(Router);

  menuSections = computed(() => {
    const isLoggedIn = this.authService.isLoggedIn();
    const isAdmin = this.authService.isAdmin();

    const layoutRoute = this.router.config.find(r => r.component === MainLayout);
    const children = layoutRoute?.children ?? [];

    const visibleItems: SidebarItem[] = children
      .filter(route => route.data?.['menu'])
      .map(route => ({
        path: `${route.path}`,
        ...(route.data!['menu'] as MenuMeta)
      }))
      .filter(item => {
        if(item.adminOnly && !isAdmin) return false;
        if(item.requiresAuth && !isLoggedIn) return false;
        return true;
      })
      .sort((a, b) => a.order - b.order);
    const sections = ['Tienda','Gestión'] as const;
    return sections
      .map(title => ({
        title,
        items: visibleItems.filter(item => item.section === title)
      }))
      .filter(section => section.items.length > 0);
  });

  getInitials(): string{
    const name = this.authService.currentUser()?.username ?? 'U';
    return name.slice(0,2).toUpperCase();
  }

  onLogout(): void{
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
