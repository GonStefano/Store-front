import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Videogame } from '../models/videogame.model';

@Injectable({
    providedIn: 'root'
})
export class VideogameService {
    private http = inject(HttpClient);
    private apiUrl = '${environment.apiURL}/videogames';

    getAllVideoGames(): Observable<Videogame[]> {
        return this.http.get<Videogame[]>(this.apiUrl);
    }
}
