import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { VideogameRequest, VideogameResponse } from '../models/videogame.model';
import { environment } from '../../environments/environment.development';
import { DeveloperResponse } from '../models/developer.model';
import { PageQuery, PageResponse } from '../models/page.model';

@Injectable({
    providedIn: 'root'
})
export class VideogameService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/videogames`;

    createVideogames(game: VideogameRequest): Observable<VideogameResponse> {
        return this.http.post<VideogameResponse>(this.apiUrl, game);
    }

    getAllVideogames(query: PageQuery = {}): Observable<PageResponse<VideogameResponse>> {
        return this.http.get<PageResponse<VideogameResponse>>(this.apiUrl,{
            params: this.buildPageParams(query)
        });
    }

    getByPlatform(platform: string, query: PageQuery = {}): Observable<PageResponse<VideogameResponse>>{
        return this.http.get<PageResponse<VideogameResponse>>(`${this.apiUrl}/platform/${encodeURIComponent(platform)}`,{
            params: this.buildPageParams(query)
        });
    }

    getByPriceRange(minPrice: number, maxPrice: number, query: PageQuery = {}): Observable<PageResponse<VideogameResponse>>{
        const params = this.buildPageParams(query)
            .set('minPrice',minPrice)
            .set('maxPrice',maxPrice);

        return this.http.get<PageResponse<VideogameResponse>>(`${this.apiUrl}/price`, {params});
    }

    getOutOfStock(query: PageQuery={}): Observable<PageResponse<VideogameResponse>>{
        return this.http.get<PageResponse<VideogameResponse>>(`${this.apiUrl}/out-of-stock`, {
            params: this.buildPageParams(query)
        });
    }

    deleteVideogame(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    private buildPageParams({ page=0, size=0, sort='title,asc'}: PageQuery): HttpParams {
        let params = new HttpParams()
            .set('page',page)
            .set('size', Math.min(size, 100));
        
        if(sort) {
            params = params.set('sort',sort);
        }

        return params
    }
}
