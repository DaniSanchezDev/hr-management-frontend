import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ClockingService } from './clocking.service';
import { ClockingType } from '../models/clocking.model';
import { environment } from '../../../environments/environment';

describe('ClockingService', () => {
  let service: ClockingService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ClockingService]
    });
    service = TestBed.inject(ClockingService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getClockings', () => {
    it('should retrieve clockings with pagination', () => {
      const mockResponse = {
        content: [
          {
            id: 1,
            employeeId: 1,
            employeeName: 'testuser',
            type: ClockingType.IN,
            timestamp: '2026-03-26T09:00:00'
          },
          {
            id: 2,
            employeeId: 1,
            employeeName: 'testuser',
            type: ClockingType.OUT,
            timestamp: '2026-03-26T18:00:00'
          }
        ],
        totalPages: 1,
        totalElements: 2,
        size: 10,
        number: 0
      };

      service.getClockings(0, 10).subscribe(response => {
        expect(response.content.length).toBe(2);
        expect(response.totalElements).toBe(2);
        expect(response.content[0].type).toBe(ClockingType.IN);
        expect(response.content[1].type).toBe(ClockingType.OUT);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/clockings?page=0&size=10`);
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should handle empty clockings list', () => {
      const mockResponse = {
        content: [],
        totalPages: 0,
        totalElements: 0,
        size: 10,
        number: 0
      };

      service.getClockings(0, 10).subscribe(response => {
        expect(response.content.length).toBe(0);
        expect(response.totalElements).toBe(0);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/clockings?page=0&size=10`);
      req.flush(mockResponse);
    });
  });

  describe('createClocking', () => {
    it('should create IN clocking', () => {
      const mockClocking = {
        id: 1,
        employeeId: 1,
        employeeName: 'testuser',
        type: ClockingType.IN,
        timestamp: '2026-03-26T09:00:00'
      };

      const request = { type: ClockingType.IN };

      service.createClocking(request).subscribe(response => {
        expect(response.type).toBe(ClockingType.IN);
        expect(response.id).toBe(1);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/clockings`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(request);
      req.flush(mockClocking);
    });

    it('should create OUT clocking', () => {
      const mockClocking = {
        id: 2,
        employeeId: 1,
        employeeName: 'testuser',
        type: ClockingType.OUT,
        timestamp: '2026-03-26T18:00:00'
      };

      const request = { type: ClockingType.OUT };

      service.createClocking(request).subscribe(response => {
        expect(response.type).toBe(ClockingType.OUT);
        expect(response.id).toBe(2);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/clockings`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(request);
      req.flush(mockClocking);
    });

    it('should handle conflict error (409) for consecutive IN/IN or OUT/OUT', () => {
      const request = { type: ClockingType.IN };

      service.createClocking(request).subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.status).toBe(409);
        }
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/clockings`);
      req.flush('Conflict', { status: 409, statusText: 'Conflict' });
    });
  });

  describe('getSummary', () => {
    it('should retrieve daily summary', () => {
      const mockSummary = {
        date: '2026-03-26',
        totalHours: 8,
        clockings: [
          {
            id: 1,
            employeeId: 1,
            employeeName: 'testuser',
            type: ClockingType.IN,
            timestamp: '2026-03-26T09:00:00'
          },
          {
            id: 2,
            employeeId: 1,
            employeeName: 'testuser',
            type: ClockingType.OUT,
            timestamp: '2026-03-26T18:00:00'
          }
        ]
      };

      service.getSummary('2026-03-26').subscribe(response => {
        expect(response.totalHours).toBe(8);
        expect(response.date).toBe('2026-03-26');
        expect(response.clockings.length).toBe(2);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/clockings/summary?date=2026-03-26`);
      expect(req.request.method).toBe('GET');
      req.flush(mockSummary);
    });

    it('should handle empty summary (no clockings for the day)', () => {
      const mockSummary = {
        date: '2026-03-26',
        totalHours: 0,
        clockings: []
      };

      service.getSummary('2026-03-26').subscribe(response => {
        expect(response.totalHours).toBe(0);
        expect(response.clockings.length).toBe(0);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/clockings/summary?date=2026-03-26`);
      req.flush(mockSummary);
    });
  });
});
