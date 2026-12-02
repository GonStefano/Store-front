import { HttpClient } from '@angular/common/http';
import { inject, Injectable, Service } from '@angular/core';
import { environment } from '../../environments/environment.development';
import { SaleRequest, SaleResponse } from '../models/sale.model';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class Sale {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/sales`;

    createSale(sale: SaleRequest): Observable<SaleResponse> {
        return this.http.post<SaleResponse>(this.apiUrl, sale)
    }
}
