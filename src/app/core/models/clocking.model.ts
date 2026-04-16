export interface Clocking {
  id: number;
  employeeId: number;
  employeeName: string;
  type: ClockingType;
  timestamp: string;
}

export enum ClockingType {
  IN = 'IN',
  OUT = 'OUT'
}

export interface CreateClockingRequest {
  type: ClockingType;
}

export interface ClockingSummary {
  date: string;
  totalHours: number;
  clockings: Clocking[];
}
