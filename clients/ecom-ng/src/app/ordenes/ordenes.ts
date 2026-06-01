import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Orden, OrdenesService } from './ordenes.service';

@Component({
  selector: 'app-ordenes',
  imports: [CommonModule],
  templateUrl: './ordenes.html',
  styleUrl: './ordenes.scss',
})
export class OrdenesPage {
  ordenes = signal<Orden[]>([]);
  loading = signal(false);
  error = signal('');

  constructor(private ordenesService: OrdenesService) {
    this.cargar();
  }

  cargar() {
    this.loading.set(true);
    this.error.set('');
    this.ordenesService.listar().subscribe({
      next: o => this.ordenes.set(o),
      error: () => this.error.set('No se pudieron cargar las órdenes'),
      complete: () => this.loading.set(false),
    });
  }

  claseEstado(estado: string): string {
    return estado?.toLowerCase().replace('_', '-') ?? '';
  }
}
