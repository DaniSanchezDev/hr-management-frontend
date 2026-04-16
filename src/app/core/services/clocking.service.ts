import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Clocking, ClockingSummary, CreateClockingRequest } from '../models/clocking.model';

export interface PagedResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
}

@Injectable({
  providedIn: 'root'
})
export class ClockingService {
  private apiUrl = `${environment.apiUrl}/clockings`;

  constructor(private http: HttpClient) {}

  getClockings(page: number = 0, size: number = 10): Observable<PagedResponse<Clocking>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<PagedResponse<Clocking>>(this.apiUrl, { params });
  }

  createClocking(request: CreateClockingRequest): Observable<Clocking> {
    return this.http.post<Clocking>(this.apiUrl, request);
  }

  getSummary(date: string): Observable<ClockingSummary> {
    const params = new HttpParams().set('date', date);
    return this.http.get<ClockingSummary>(`${this.apiUrl}/summary`, { params });
  }
}
