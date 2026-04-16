import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Absence, AbsencePageResponse, AbsenceStatus, CreateAbsenceRequest } from '../models/absence.model';

@Injectable({
  providedIn: 'root'
})
export class AbsenceService {
  private apiUrl = `${environment.apiUrl}/leaves`;

  constructor(private http: HttpClient) {}

  createAbsence(request: CreateAbsenceRequest): Observable<Absence> {
    return this.http.post<Absence>(this.apiUrl, request);
  }

  getAbsences(
    status?: AbsenceStatus,
    page: number = 0,
    size: number = 10
  ): Observable<AbsencePageResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (status) {
      params = params.set('status', status);
    }

    return this.http.get<AbsencePageResponse>(this.apiUrl, { params });
  }

  approveAbsence(id: number): Observable<Absence> {
    return this.http.post<Absence>(`${this.apiUrl}/${id}/approve`, {});
  }

  rejectAbsence(id: number): Observable<Absence> {
    return this.http.post<Absence>(`${this.apiUrl}/${id}/reject`, {});
  }
}
