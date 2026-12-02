import { LucideIcon } from "@lucide/angular";

export interface MenuMeta {
    label: string;
    section: 'Tienda' | 'Gestión';
    order: number;
    icon: LucideIcon;
    requiresAuth?: boolean;
    adminOnly?: boolean;
}

export interface SidebarItem extends MenuMeta {
    path: string;
}