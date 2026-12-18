import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { CustomerRequest, CustomerResponse } from '../models/customer.model';
import { PageQuery, PageResponse } from '../models/page.model';
import { buildPageParams } from '../utils/page-params';

@Injectable({
    providedIn: 'root'
})
export class Customer {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/customer`;

    createCustomer(customer: CustomerRequest): Observable<void>{
        return this.http.post<void>(this.apiUrl, customer);
    }

    gelAllCustomer(query: PageQuery = {}): Observable<PageResponse<CustomerResponse>>{
        return this.http.get<PageResponse<CustomerResponse>>(this.apiUrl,{
            params: buildPageParams(query)
        });
    }

    updateCustomer(id: number, customer: CustomerRequest): Observable<void>{
        return this.http.put<void>(`${this.apiUrl}/${id}`,customer);
    }

    deleteCustomer(id: number): Observable<void>{
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
