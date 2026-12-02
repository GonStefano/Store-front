import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment.development';
import { SaleRequest, SaleResponse } from '../models/sale.model';
import { Observable } from 'rxjs';
import { PageQuery, PageResponse } from '../models/page.model';
import { buildPageParams } from '../utils/page-params';

@Injectable({
    providedIn: 'root'
})
export class Sale {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/sales`;

    createSale(sale: SaleRequest): Observable<SaleResponse> {
        return this.http.post<SaleResponse>(this.apiUrl, sale)
    }

    getAllSales(query: PageQuery = {}): Observable<PageResponse<SaleResponse>>{
        return this.http.get<PageResponse<SaleResponse>>(this.apiUrl,{
            params: buildPageParams(query)
        });
    }
}
