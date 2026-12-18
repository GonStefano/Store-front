import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthResponse, LoginRequest } from '../models/auth.model';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/auth`;
    private readonly STORAGE_KEY = 'pixelvault_auth';

    currentUser = signal<AuthResponse | null>(this.loadUserFromStorage());

    isLoggedIn = computed(() => this.currentUser() !== null);
    isAdmin = computed(() => {
        const role = this.currentUser()?.role ?? '';
        return role === 'ADMIN' || role === 'ROLE_ADMIN';
    });

    login(credentials: LoginRequest): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
            tap((response) => {
                localStorage.setItem(this.STORAGE_KEY, JSON.stringify(response));
                this.currentUser.set(response);
            })
        );
    }

    logout(): void {
        localStorage.removeItem(this.STORAGE_KEY);
        this.currentUser.set(null);
    }

    getToken(): string | null {
        return this.currentUser()?.token ?? null;
    }

    private loadUserFromStorage(): AuthResponse | null {
        const saved = localStorage.getItem(this.STORAGE_KEY);
        if (!saved) return null;
        try {
            return JSON.parse(saved) as AuthResponse;
        } catch {
            localStorage.removeItem(this.STORAGE_KEY);
            return null;
        }
    }
}
