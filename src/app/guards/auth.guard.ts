import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { AuthService } from "../services/auth";

export const authGuard: CanActivateFn = () => {
    const authService = inject(AuthService);
    const router = inject(Router);
    
    if(authService.isLoggedIn()) {
        return true;
    }

    router.createUrlTree(['/login']);
    return false;
};

export const adminGuard: CanActivateFn = () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if(authService.isLoggedIn() && authService.isAdmin()){
        return true;
    }

    router.createUrlTree(['/catalog']);
    return false;
}