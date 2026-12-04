import { Component, inject, OnInit, signal } from '@angular/core';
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

  protected fotos = signal<Foto[]>([]);
  protected total = signal(0);
  protected cargando = signal(true);
  protected busqueda = signal('');

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.fotosService.listar({ q: this.busqueda(), limit: 12 }).subscribe({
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

  eliminar(foto: Foto) {
    this.fotosService.eliminar(foto.id).subscribe({
      // Quita la tarjeta eliminada sin recargar
      next: () => this.fotos.update((l) => l.filter((f) => f.id !== foto.id)),
      error: (e) =>
        alert(e.status === 403 ? 'Solo un admin puede eliminar' : 'Error'),
    });
  }
}
