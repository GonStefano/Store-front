import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { AdminUserCreateRequest, UserResponse } from '../models/auth.model';
import { Observable } from 'rxjs';
import { PageQuery, PageResponse } from '../models/page.model';
import { buildPageParams } from '../utils/page-params';

@Injectable({
    providedIn: 'root'
})
export class AdminService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/admin`;

    createEmployee(user: AdminUserCreateRequest): Observable<UserResponse> {
        return this.http.post<UserResponse>(`${this.apiUrl}/register`, user);
    }

    getStaffUsers(query: PageQuery = {}): Observable<PageResponse<UserResponse>> {
        return this.http.get<PageResponse<UserResponse>>(`${this.apiUrl}/users`, {
            params: buildPageParams(query, 'username,asc')
        });
    }

    deleteEmployee(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
