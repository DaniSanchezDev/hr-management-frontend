import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { AbsenceService } from '../../../core/services/absence.service';
import { AuthService } from '../../../core/services/auth.service';
import { Absence, AbsenceStatus } from '../../../core/models/absence.model';
import { UserRole } from '../../../core/models/user.model';

@Component({
  selector: 'app-absence-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSelectModule,
    MatButtonModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatIconModule,
    MatToolbarModule
  ],
  templateUrl: './absence-list.component.html',
  styleUrl: './absence-list.component.scss'
})
export class AbsenceListComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  absences: Absence[] = [];
  displayedColumns: string[] = ['id', 'employeeName', 'type', 'startDate', 'endDate', 'status', 'createdAt'];
  
  selectedStatus: string = 'ALL';
  currentPage: number = 0;
  pageSize: number = 10;
  totalPages: number = 0;
  totalElements: number = 0;
  
  isManager: boolean = false;
  isLoading: boolean = false;

  AbsenceStatus = AbsenceStatus;

  constructor(
    private absenceService: AbsenceService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.checkUserRole();
    this.loadAbsences();
  }

  checkUserRole(): void {
    this.isManager = this.authService.hasRole(UserRole.MANAGER);
    if (this.isManager) {
      this.displayedColumns.push('actions');
    }
  }

  loadAbsences(): void {
    this.isLoading = true;
    const status = this.selectedStatus === 'ALL' ? undefined : this.selectedStatus as AbsenceStatus;
    
    this.absenceService.getAbsences(status, this.currentPage, this.pageSize).subscribe({
      next: (response) => {
        this.absences = response.content;
        this.totalPages = response.totalPages;
        this.totalElements = response.totalElements;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading absences:', error);
        this.isLoading = false;
      }
    });
  }

  onStatusFilterChange(): void {
    this.currentPage = 0;
    this.loadAbsences();
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadAbsences();
  }

  approveAbsence(id: number): void {
    if (!this.isManager) return;
    
    this.absenceService.approveAbsence(id).subscribe({
      next: () => {
        this.loadAbsences();
      },
      error: (error) => {
        console.error('Error approving absence:', error);
      }
    });
  }

  rejectAbsence(id: number): void {
    if (!this.isManager) return;
    
    this.absenceService.rejectAbsence(id).subscribe({
      next: () => {
        this.loadAbsences();
      },
      error: (error) => {
        console.error('Error rejecting absence:', error);
      }
    });
  }

  getStatusClass(status: AbsenceStatus): string {
    switch (status) {
      case AbsenceStatus.APPROVED:
        return 'status-approved';
      case AbsenceStatus.REJECTED:
        return 'status-rejected';
      case AbsenceStatus.PENDING:
        return 'status-pending';
      default:
        return '';
    }
  }

  getTypeLabel(type: string): string {
    const labels: { [key: string]: string } = {
      'VACATION': 'Vacaciones',
      'SICK_LEAVE': 'Baja médica',
      'UNPAID_LEAVE': 'Permiso sin sueldo',
      'OTHER': 'Otro'
    };
    return labels[type] || type;
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  createAbsence(): void {
    this.router.navigate(['/absences/create']);
  }
}
