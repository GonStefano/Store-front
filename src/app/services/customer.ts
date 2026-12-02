import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment.development';
import { Observable } from 'rxjs';
import { CustomerRequest, CustomerResponse } from '../models/customer.model';

@Injectable({
    providedIn: 'root'
})
export class Customer {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/customer`;

    createCustomer(customer: CustomerRequest): Observable<CustomerResponse>{
        return this.http.post<CustomerResponse>(this.apiUrl, customer);
    }
}
