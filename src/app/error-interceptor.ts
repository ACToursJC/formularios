import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {

  constructor(private router: Router) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        
        // Error 0: El servidor no responde (está caído)
        // Error 500 con 'DB_ERROR': Problema crítico de conexión en backend
        if (error.status === 0 || (error.status === 500 && error.error?.error === 'DB_ERROR')) {
          console.error('Servidor desconectado o error de BD. Redirigiendo...');
          alert('Se ha perdido la conexión con el servidor. Volviendo al inicio.');
          this.router.navigate(['/']);
        }

        return throwError(() => error);
      })
    );
  }
}