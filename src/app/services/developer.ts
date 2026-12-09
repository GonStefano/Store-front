import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment.development';
import { DeveloperRequest, DeveloperResponse } from '../models/developer.model';
import { Observable } from 'rxjs';
import { PageQuery, PageResponse } from '../models/page.model';
import { buildPageParams } from '../utils/page-params';

@Injectable({
    providedIn: 'root'
})
export class Developer {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/developer`;

    createDeveloper(req : DeveloperRequest): Observable<DeveloperResponse>{
        return this.http.post<DeveloperResponse>(this.apiUrl, req);
    }

    getAllDevelopers(query: PageQuery = {}): Observable<PageResponse<DeveloperResponse>> {
        return this.http.get<PageResponse<DeveloperResponse>>(this.apiUrl, {
            params: buildPageParams(query)
        });
    }

    deleteDeveloper(id : number): Observable<void>{
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    updateDeveloper(id: number, dev: DeveloperRequest): Observable<void>{
        return  this.http.put<void>(`${this.apiUrl}/${id}`, dev)
    }
}
