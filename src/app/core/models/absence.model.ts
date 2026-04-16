export interface Absence {
  id: number;
  employeeId: number;
  employeeName: string;
  type: AbsenceType;
  startDate: string;
  endDate: string;
  status: AbsenceStatus;
  createdAt: string;
  approvedAt?: string;
  approvedBy?: number;
}

export enum AbsenceType {
  VACATION = 'VACATION',
  SICK_LEAVE = 'SICK_LEAVE',
  UNPAID_LEAVE = 'UNPAID_LEAVE',
  OTHER = 'OTHER'
}

export enum AbsenceStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export interface CreateAbsenceRequest {
  type: AbsenceType;
  startDate: string;
  endDate: string;
}

export interface AbsencePageResponse {
  content: Absence[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}
