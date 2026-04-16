import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AbsenceService } from '../../../core/services/absence.service';
import { AbsenceType } from '../../../core/models/absence.model';

@Component({
  selector: 'app-absence-create',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatToolbarModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './absence-create.component.html',
  styleUrl: './absence-create.component.scss'
})
export class AbsenceCreateComponent implements OnInit {
  absenceForm: FormGroup;
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';

  absenceTypes = [
    { value: AbsenceType.VACATION, label: 'Vacaciones' },
    { value: AbsenceType.SICK_LEAVE, label: 'Baja Médica' },
    { value: AbsenceType.UNPAID_LEAVE, label: 'Permiso sin Sueldo' },
    { value: AbsenceType.OTHER, label: 'Otro' }
  ];

  minDate: Date = new Date();

  constructor(
    private fb: FormBuilder,
    private absenceService: AbsenceService,
    private router: Router
  ) {
    this.absenceForm = this.fb.group({
      type: ['', [Validators.required]],
      startDate: ['', [Validators.required]],
      endDate: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {}

  onSubmit(): void {
    if (this.absenceForm.invalid) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const formValue = this.absenceForm.value;
    const request = {
      type: formValue.type,
      startDate: this.formatDate(formValue.startDate),
      endDate: this.formatDate(formValue.endDate)
    };

    console.log('Request being sent:', request);
    console.log('Form value:', formValue);

    this.absenceService.createAbsence(request).subscribe({
      next: () => {
        this.isLoading = false;
        this.successMessage = 'Solicitud de ausencia creada exitosamente';
        setTimeout(() => {
          this.router.navigate(['/absences']);
        }, 1500);
      },
      error: (error) => {
        this.isLoading = false;
        
        if (error.status === 409) {
          this.errorMessage = 'Ya existe una ausencia aprobada en estas fechas.';
        } else if (error.status === 422) {
          this.errorMessage = 'Fechas inválidas. Las fechas deben ser futuras o presentes.';
        } else {
          this.errorMessage = 'Error al crear la solicitud de ausencia. Inténtalo de nuevo.';
        }
        
        console.error('Error creating absence:', error);
      }
    });
  }

  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  goBack(): void {
    this.router.navigate(['/absences']);
  }

  get type() {
    return this.absenceForm.get('type');
  }

  get startDate() {
    return this.absenceForm.get('startDate');
  }

  get endDate() {
    return this.absenceForm.get('endDate');
  }
}
