import { HttpClient } from '@angular/common/http';
import { inject, Injectable, Service } from '@angular/core';
import { environment } from '../../environments/environment.development';
import { DeveloperRequest, DeveloperResponse } from '../models/developer.model';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class Developer {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/developer`;

    createDeveloper(req : DeveloperRequest): Observable<DeveloperResponse>{
        return this.http.post<DeveloperResponse>(this.apiUrl, req);
    }

    getAllDevelopers(): Observable<DeveloperResponse[]> {
        return this.http.get<DeveloperResponse[]>(this.apiUrl);
    }

    deleteDeveloper(id : number): Observable<void>{
        return this.http.delete<void>(`${this.http}/${id}`);
    }
}
