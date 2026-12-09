import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { VideogameRequest, VideogameResponse } from '../models/videogame.model';
import { environment } from '../../environments/environment.development';
import { PageQuery, PageResponse } from '../models/page.model';
import { buildPageParams } from '../utils/page-params';

@Injectable({
    providedIn: 'root'
})
export class VideogameService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/videogame`;

    createVideogames(game: VideogameRequest): Observable<VideogameResponse> {
        return this.http.post<VideogameResponse>(this.apiUrl, game);
    }

    getAllVideogames(query: PageQuery = {}): Observable<PageResponse<VideogameResponse>> {
        return this.http.get<PageResponse<VideogameResponse>>(this.apiUrl,{
            params: buildPageParams(query, 'title,asc')
        });
    }

    getByPlatform(platform: string, query: PageQuery = {}): Observable<PageResponse<VideogameResponse>>{
        return this.http.get<PageResponse<VideogameResponse>>(`${this.apiUrl}/platform/${encodeURIComponent(platform)}`,{
            params: buildPageParams(query, 'title,asc')
        });
    }

    getByPriceRange(minPrice: number, maxPrice: number, query: PageQuery = {}): Observable<PageResponse<VideogameResponse>>{
        const params = buildPageParams(query, 'title,asc')
            .set('minPrice',minPrice)
            .set('maxPrice',maxPrice);

        return this.http.get<PageResponse<VideogameResponse>>(`${this.apiUrl}/price`, {params});
    }

    getOutOfStock(query: PageQuery={}): Observable<PageResponse<VideogameResponse>>{
        return this.http.get<PageResponse<VideogameResponse>>(`${this.apiUrl}/out-of-stock`, {
            params: buildPageParams(query, 'title,asc')
        });
    }

    deleteVideogame(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    updateVideogame(id: number, game: VideogameRequest): Observable<VideogameResponse>{
        return this.http.put<VideogameResponse>(`${this.apiUrl}/${id}`,game);
    }
}
