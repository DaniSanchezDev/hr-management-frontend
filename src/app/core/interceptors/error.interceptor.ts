import { HttpErrorResponse, HttpEvent, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, Observable, throwError } from 'rxjs';

export function errorInterceptor(
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> {
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        localStorage.clear();
        router.navigate(['/login']);
      }

      if (error.status === 401 || error.status === 403) {
        console.error('No autorizado');
      } else if (error.status === 404) {
        console.error('Recurso no encontrado');
      } else if (error.status === 500) {
        console.error('Error interno del servidor');
      } else {
        console.error('Error en la solicitud:', error);
      }

      return throwError(() => error);
    })
  );
}
