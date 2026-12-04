import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth-service';

@Component({
  selector: 'app-registro',
  imports: [FormsModule, RouterLink],
  templateUrl: './registro.html',
  styleUrl: './registro.css',
})
export class Registro {
  private auth = inject(AuthService);
  private router = inject(Router);

  protected nombre = signal('');
  protected email = signal('');
  protected password = signal('');
  protected errores = signal<string[]>([]);

  registrar() {
    this.errores.set([]);
    this.auth.registro(this.nombre(), this.email(), this.password()).subscribe({
      // Tras registrarse, el AuthService ya inició sesión → vamos a la galería
      next: () => this.router.navigate(['/']),
      // Los mensajes de validación vienen del backend (class-validator)
      error: (e) => this.errores.set([e.error?.message].flat()),
    });
  }
}
