import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AbsenceService } from './absence.service';
import { AbsenceType, AbsenceStatus } from '../models/absence.model';
import { environment } from '../../../environments/environment';

describe('AbsenceService', () => {
  let service: AbsenceService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AbsenceService]
    });
    service = TestBed.inject(AbsenceService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getAbsences', () => {
    it('should retrieve absences with pagination', () => {
      const mockResponse = {
        content: [
          {
            id: 1,
            employeeId: 1,
            employeeName: 'testuser',
            type: AbsenceType.VACATION,
            startDate: '2026-04-01',
            endDate: '2026-04-05',
            status: AbsenceStatus.PENDING,
            createdAt: '2026-03-26T10:00:00'
          }
        ],
        totalPages: 1,
        totalElements: 1,
        size: 10,
        number: 0
      };

      service.getAbsences(undefined, 0, 10).subscribe(response => {
        expect(response.content.length).toBe(1);
        expect(response.content[0].type).toBe(AbsenceType.VACATION);
        expect(response.content[0].status).toBe(AbsenceStatus.PENDING);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/leaves?page=0&size=10`);
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should retrieve absences filtered by status', () => {
      const mockResponse = {
        content: [
          {
            id: 1,
            employeeId: 1,
            employeeName: 'testuser',
            type: AbsenceType.VACATION,
            startDate: '2026-04-01',
            endDate: '2026-04-05',
            status: AbsenceStatus.APPROVED,
            createdAt: '2026-03-26T10:00:00',
            approvedAt: '2026-03-26T11:00:00',
            approvedBy: 2
          }
        ],
        totalPages: 1,
        totalElements: 1,
        size: 10,
        number: 0
      };

      service.getAbsences(AbsenceStatus.APPROVED, 0, 10).subscribe(response => {
        expect(response.content.length).toBe(1);
        expect(response.content[0].status).toBe(AbsenceStatus.APPROVED);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/leaves?page=0&size=10&status=APPROVED`);
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });
  });

  describe('createAbsence', () => {
    it('should create a new absence', () => {
      const mockAbsence = {
        id: 1,
        employeeId: 1,
        employeeName: 'testuser',
        type: AbsenceType.VACATION,
        startDate: '2026-04-01',
        endDate: '2026-04-05',
        status: AbsenceStatus.PENDING,
        createdAt: '2026-03-26T10:00:00'
      };

      const request = {
        type: AbsenceType.VACATION,
        startDate: '2026-04-01',
        endDate: '2026-04-05'
      };

      service.createAbsence(request).subscribe(response => {
        expect(response.type).toBe(AbsenceType.VACATION);
        expect(response.status).toBe(AbsenceStatus.PENDING);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/leaves`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(request);
      req.flush(mockAbsence);
    });

    it('should handle conflict error (409) for overlapping absences', () => {
      const request = {
        type: AbsenceType.VACATION,
        startDate: '2026-04-01',
        endDate: '2026-04-05'
      };

      service.createAbsence(request).subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.status).toBe(409);
        }
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/leaves`);
      req.flush('Conflict', { status: 409, statusText: 'Conflict' });
    });

    it('should handle validation error (422) for invalid dates', () => {
      const request = {
        type: AbsenceType.VACATION,
        startDate: '2026-04-05',
        endDate: '2026-04-01'
      };

      service.createAbsence(request).subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.status).toBe(422);
        }
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/leaves`);
      req.flush('Unprocessable Entity', { status: 422, statusText: 'Unprocessable Entity' });
    });
  });

  describe('approveAbsence', () => {
    it('should approve an absence', () => {
      const mockAbsence = {
        id: 1,
        employeeId: 1,
        employeeName: 'testuser',
        type: AbsenceType.VACATION,
        startDate: '2026-04-01',
        endDate: '2026-04-05',
        status: AbsenceStatus.APPROVED,
        createdAt: '2026-03-26T10:00:00',
        approvedAt: '2026-03-26T11:00:00',
        approvedBy: 2
      };

      service.approveAbsence(1).subscribe(response => {
        expect(response.status).toBe(AbsenceStatus.APPROVED);
        expect(response.approvedAt).toBeTruthy();
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/leaves/1/approve`);
      expect(req.request.method).toBe('POST');
      req.flush(mockAbsence);
    });
  });

  describe('rejectAbsence', () => {
    it('should reject an absence', () => {
      const mockAbsence = {
        id: 1,
        employeeId: 1,
        employeeName: 'testuser',
        type: AbsenceType.VACATION,
        startDate: '2026-04-01',
        endDate: '2026-04-05',
        status: AbsenceStatus.REJECTED,
        createdAt: '2026-03-26T10:00:00',
        approvedAt: '2026-03-26T11:00:00',
        approvedBy: 2
      };

      service.rejectAbsence(1).subscribe(response => {
        expect(response.status).toBe(AbsenceStatus.REJECTED);
        expect(response.approvedAt).toBeTruthy();
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/leaves/1/reject`);
      expect(req.request.method).toBe('POST');
      req.flush(mockAbsence);
    });
  });
});
