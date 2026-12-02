import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment.development';
import { AdminUserCreateRequest, UserResponse } from '../models/auth.model';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class Admin {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/admin`;

    createEmployee(user: AdminUserCreateRequest): Observable<UserResponse>{
        return this.http.post<UserResponse>(`${this.apiUrl}/register`, user);
    }

}
