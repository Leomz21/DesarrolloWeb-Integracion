import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FotosService } from '../../services/fotos-service';
import { AuthService } from '../../services/auth-service';
import { Foto } from '../../models/foto';

@Component({
  selector: 'app-galeria',
  imports: [FormsModule],
  templateUrl: './galeria.html',
  styleUrl: './galeria.css',
})
export class Galeria implements OnInit {
  private fotosService = inject(FotosService);
  protected auth = inject(AuthService);

  private readonly limit = 12;

  protected fotos = signal<Foto[]>([]);
  protected total = signal(0);
  protected cargando = signal(true);
  protected busqueda = signal('');
  protected page = signal(1);

  // Reto: número total de páginas a partir de total y limit
  protected totalPaginas = computed(() =>
    Math.max(1, Math.ceil(this.total() / this.limit)),
  );

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.fotosService
      .listar({ q: this.busqueda(), page: this.page(), limit: this.limit })
      .subscribe({
        next: (pagina) => {
          this.fotos.set(pagina.data);
          this.total.set(pagina.total);
          this.cargando.set(false);
        },
        error: () => {
          this.fotos.set([]);
          this.total.set(0);
          this.cargando.set(false);
        },
      });
  }

  // Al buscar, vuelve a la primera página
  buscar() {
    this.page.set(1);
    this.cargar();
  }

  // Reto: paginación
  anterior() {
    if (this.page() > 1) {
      this.page.update((p) => p - 1);
      this.cargar();
    }
  }

  siguiente() {
    if (this.page() < this.totalPaginas()) {
      this.page.update((p) => p + 1);
      this.cargar();
    }
  }

  // Reto: editar la calificación → PATCH /api/fotos/:id
  actualizarCalificacion(foto: Foto, valor: string) {
    const calificacion = Number(valor);
    this.fotosService.actualizar(foto.id, { calificacion }).subscribe({
      next: (actualizada) =>
        this.fotos.update((l) =>
          l.map((f) => (f.id === foto.id ? actualizada : f)),
        ),
      error: (e) =>
        alert(
          e.status === 403
            ? 'Solo el autor o un admin puede editar'
            : 'Error al actualizar',
        ),
    });
  }

  eliminar(foto: Foto) {
    this.fotosService.eliminar(foto.id).subscribe({
      next: () => this.fotos.update((l) => l.filter((f) => f.id !== foto.id)),
      error: (e) =>
        alert(e.status === 403 ? 'Solo un admin puede eliminar' : 'Error'),
    });
  }
}
