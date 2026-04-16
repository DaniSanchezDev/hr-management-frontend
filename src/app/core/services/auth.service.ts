import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse, UserRole, UserSession } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = environment.apiUrl;
  private readonly _session = signal<UserSession | null>(this.getUserSession());

  get session() {
    return this._session.asReadonly();
  }

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, credentials)
      .pipe(
        tap(response => {
          const session: UserSession = {
            token: response.token,
            username: response.username,
            role: response.role as UserRole
          };
          this.setSession(session);
        })
      );
  }

  logout(): void {
    this.clearSession();
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    const session = this.getUserSession();
    if (!session) return false;

    try {
      const payload = this.decodeToken(session.token);
      const now = Math.floor(Date.now() / 1000);
      return payload.exp > now;
    } catch (e) {
      console.error('Error validando sesión:', e);
      return false;
    }
  }

  getUserSession(): UserSession | null {
    const storedSession = localStorage.getItem('userSession');
    if (!storedSession) return null;

    try {
      return JSON.parse(storedSession) as UserSession;
    } catch {
      return null;
    }
  }

  getToken(): string | null {
    const session = this.getUserSession();
    return session?.token || null;
  }

  hasRole(role: UserRole): boolean {
    const session = this.getUserSession();
    return session?.role === role;
  }

  private setSession(session: UserSession | null): void {
    if (session) {
      localStorage.setItem('userSession', JSON.stringify(session));
    } else {
      localStorage.removeItem('userSession');
    }
    this._session.set(session);
  }

  private clearSession(): void {
    this._session.set(null);
    localStorage.removeItem('userSession');
  }

  private decodeToken(token: string): any {
    try {
      const payload = token.split('.')[1];
      const decodedPayload = atob(payload);
      return JSON.parse(decodedPayload);
    } catch (e) {
      console.error('Error decodificando token:', e);
      return null;
    }
  }
}
