import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatCardModule } from '@angular/material/card';
import { ClockingService } from '../../../core/services/clocking.service';
import { AuthService } from '../../../core/services/auth.service';
import { Clocking, ClockingType } from '../../../core/models/clocking.model';
import { UserRole } from '../../../core/models/user.model';

@Component({
  selector: 'app-clocking-list',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatIconModule,
    MatToolbarModule,
    MatCardModule
  ],
  templateUrl: './clocking-list.component.html',
  styleUrl: './clocking-list.component.scss'
})
export class ClockingListComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  clockings: Clocking[] = [];
  displayedColumns: string[] = ['id', 'employeeName', 'type', 'timestamp'];
  
  isLoading: boolean = false;
  currentPage: number = 0;
  pageSize: number = 10;
  totalPages: number = 0;
  totalElements: number = 0;
  isManager: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  
  // Resumen diario
  selectedDate: Date = new Date();
  dailySummary: any = null;
  loadingSummary: boolean = false;

  ClockingType = ClockingType;

  constructor(
    private clockingService: ClockingService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.isManager = this.authService.hasRole(UserRole.MANAGER);
    this.loadClockings();
    if (!this.isManager) {
      this.loadDailySummary();
    }
  }

  loadClockings(): void {
    this.isLoading = true;
    
    this.clockingService.getClockings(this.currentPage, this.pageSize).subscribe({
      next: (response) => {
        this.clockings = response.content;
        this.totalPages = response.totalPages;
        this.totalElements = response.totalElements;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading clockings:', error);
        this.isLoading = false;
      }
    });
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadClockings();
  }

  registerClocking(type: ClockingType): void {
    this.errorMessage = '';
    this.successMessage = '';
    
    this.clockingService.createClocking({ type }).subscribe({
      next: () => {
        this.successMessage = `Fichaje ${type === ClockingType.IN ? 'de entrada' : 'de salida'} registrado correctamente`;
        this.loadClockings();
        
        // Recargar resumen diario para actualizar horas trabajadas
        if (!this.isManager) {
          this.loadDailySummary();
        }
        
        // Limpiar mensaje de éxito después de 3 segundos
        setTimeout(() => {
          this.successMessage = '';
        }, 3000);
      },
      error: (error) => {
        console.error('Error registering clocking:', error);
        
        // Mensajes específicos según el código de error
        if (error.status === 409) {
          const lastType = type === ClockingType.IN ? 'entrada' : 'salida';
          this.errorMessage = `No puedes registrar dos fichajes de ${lastType} consecutivos. Tu último fichaje fue de ${lastType}.`;
        } else if (error.status === 422) {
          this.errorMessage = 'Tipo de fichaje inválido. Debe ser IN (entrada) o OUT (salida).';
        } else {
          this.errorMessage = 'Error al registrar el fichaje. Inténtalo de nuevo.';
        }
      }
    });
  }

  loadDailySummary(): void {
    this.loadingSummary = true;
    const dateStr = this.formatDateForApi(this.selectedDate);
    
    this.clockingService.getSummary(dateStr).subscribe({
      next: (summary) => {
        this.dailySummary = summary;
        this.loadingSummary = false;
      },
      error: (error) => {
        console.error('Error loading summary:', error);
        this.loadingSummary = false;
      }
    });
  }

  formatDateForApi(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  getWorkedHours(): string {
    if (!this.dailySummary || !this.dailySummary.workedMinutes) {
      return '0h 0m';
    }
    const hours = Math.floor(this.dailySummary.workedMinutes / 60);
    const minutes = this.dailySummary.workedMinutes % 60;
    return `${hours}h ${minutes}m`;
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}
