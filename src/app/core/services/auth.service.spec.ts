import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { UserRole } from '../models/user.model';
import { environment } from '../../../environments/environment';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AuthService,
        { provide: Router, useValue: routerSpy }
      ]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('login', () => {
    it('should authenticate user and store session', () => {
      const mockResponse = {
        token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0dXNlciIsImV4cCI6OTk5OTk5OTk5OX0.test',
        username: 'testuser',
        role: UserRole.USER
      };

      const credentials = { username: 'testuser', password: 'password' };

      service.login(credentials).subscribe(response => {
        expect(response).toEqual(mockResponse);
        const session = service.getUserSession();
        expect(session).toBeTruthy();
        expect(session?.token).toBe(mockResponse.token);
        expect(session?.username).toBe('testuser');
        expect(session?.role).toBe(UserRole.USER);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(credentials);
      req.flush(mockResponse);
    });

    it('should handle login error', () => {
      const credentials = { username: 'testuser', password: 'wrongpassword' };

      service.login(credentials).subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.status).toBe(401);
        }
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
      req.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });
    });
  });

  describe('logout', () => {
    it('should clear session and navigate to login', () => {
      const session = {
        token: 'test-token',
        username: 'testuser',
        role: UserRole.USER
      };
      localStorage.setItem('userSession', JSON.stringify(session));

      service.logout();

      expect(localStorage.getItem('userSession')).toBeNull();
      expect(router.navigate).toHaveBeenCalledWith(['/login']);
    });
  });

  describe('isAuthenticated', () => {
    it('should return true when valid token exists', () => {
      const validToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0dXNlciIsImV4cCI6OTk5OTk5OTk5OX0.test';
      const session = {
        token: validToken,
        username: 'testuser',
        role: UserRole.USER
      };
      localStorage.setItem('userSession', JSON.stringify(session));

      expect(service.isAuthenticated()).toBe(true);
    });

    it('should return false when no session exists', () => {
      expect(service.isAuthenticated()).toBe(false);
    });

    it('should return false when token is expired', () => {
      const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0dXNlciIsImV4cCI6MTAwMDAwMDAwMH0.test';
      const session = {
        token: expiredToken,
        username: 'testuser',
        role: UserRole.USER
      };
      localStorage.setItem('userSession', JSON.stringify(session));

      expect(service.isAuthenticated()).toBe(false);
    });
  });

  describe('getUserSession', () => {
    it('should return user session from localStorage', () => {
      const session = {
        token: 'test-token',
        username: 'testuser',
        role: UserRole.USER
      };
      localStorage.setItem('userSession', JSON.stringify(session));

      const result = service.getUserSession();
      expect(result).toEqual(session);
    });

    it('should return null when no session exists', () => {
      expect(service.getUserSession()).toBeNull();
    });

    it('should return null when session is invalid JSON', () => {
      localStorage.setItem('userSession', 'invalid-json');
      expect(service.getUserSession()).toBeNull();
    });
  });

  describe('getToken', () => {
    it('should return token from session', () => {
      const session = {
        token: 'test-token',
        username: 'testuser',
        role: UserRole.USER
      };
      localStorage.setItem('userSession', JSON.stringify(session));

      expect(service.getToken()).toBe('test-token');
    });

    it('should return null when no session exists', () => {
      expect(service.getToken()).toBeNull();
    });
  });

  describe('hasRole', () => {
    it('should return true when user has the specified role', () => {
      const session = {
        token: 'test-token',
        username: 'manager',
        role: UserRole.MANAGER
      };
      localStorage.setItem('userSession', JSON.stringify(session));

      expect(service.hasRole(UserRole.MANAGER)).toBe(true);
    });

    it('should return false when user does not have the specified role', () => {
      const session = {
        token: 'test-token',
        username: 'employee',
        role: UserRole.USER
      };
      localStorage.setItem('userSession', JSON.stringify(session));

      expect(service.hasRole(UserRole.MANAGER)).toBe(false);
    });

    it('should return false when no session exists', () => {
      expect(service.hasRole(UserRole.USER)).toBe(false);
    });
  });
});
