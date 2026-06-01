import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Categoria, Producto, ProductoRequest, ProductosService } from './productos.service';
import { AuthService } from '../core/auth/auth.service';
import { CarritoService } from '../carrito/carrito.service';

@Component({
  selector: 'app-productos',
  imports: [CommonModule, FormsModule],
  templateUrl: './productos.html',
  styleUrl: './productos.scss',
})
export class Productos {
  productos = signal<Producto[]>([]);
  categorias = signal<Categoria[]>([]);
  loading = signal(false);
  error = signal('');
  info = signal('');
  formNombre = '';
  formDescripcion = '';
  formSku = '';
  formPrecio: number | null = null;
  formStock: number | null = null;
  formIdCategoria: number | null = null;
  editandoId: number | null = null;

  constructor(
    private productosService: ProductosService,
    private carritoService: CarritoService,
    private router: Router,
    protected auth: AuthService,
  ) {
    this.cargarCategorias();
    this.cargarProductos();
  }

  cargarCategorias() {
    this.productosService.listarCategorias()
      .subscribe({
        next: categorias => this.categorias.set(categorias),
        error: () => this.error.set('No se pudieron cargar las categorías'),
      });
  }

  cargarProductos() {
    this.loading.set(true);
    this.error.set('');

    this.productosService.listar().subscribe({
      next: productos => this.productos.set(productos),
      error: () => {
        this.error.set('No se pudieron cargar los productos');
        this.loading.set(false);
      },
      complete: () => this.loading.set(false),
    });
  }

  guardarProducto() {
    const producto = this.obtenerProductoDesdeFormulario();
    if (!producto) return;

    if (this.editandoId != null) {
      this.productosService.actualizar(this.editandoId, producto)
        .subscribe({
          next: () => {
            this.cancelarEdicion();
            this.cargarProductos();
          },
          error: () => this.error.set('No se pudo actualizar el producto'),
        });
      return;
    }

    this.productosService.crear(producto)
      .subscribe({
        next: () => {
          this.limpiarFormulario();
          this.cargarProductos();
        },
        error: () => this.error.set('No se pudo crear el producto'),
      });
  }

  agregarAlCarrito(producto: Producto) {
    if (!this.auth.isAuthenticated() || this.auth.userId() == null) {
      this.router.navigate(['/auth'], { queryParams: { returnUrl: '/productos' } });
      return;
    }

    this.info.set('');
    this.carritoService.agregarItem(this.auth.userId()!, {
      productoId: producto.id,
      cantidad: 1,
    }).subscribe({
      next: () => this.info.set(`"${producto.nombre}" agregado al carrito`),
      error: () => this.error.set('No se pudo agregar al carrito'),
    });
  }

  iniciarEdicion(producto: Producto) {
    this.editandoId = producto.id;
    this.formNombre = producto.nombre;
    this.formDescripcion = producto.descripcion;
    this.formSku = producto.sku ?? '';
    this.formPrecio = producto.precio ?? null;
    this.formStock = producto.stock ?? null;
    this.formIdCategoria = producto.idCategoria;
  }

  cancelarEdicion() {
    this.editandoId = null;
    this.limpiarFormulario();
  }

  eliminarProducto(id: number) {
    if (!confirm(`¿Está seguro de eliminar el producto ${id}?`)) return;

    this.productosService.eliminar(id)
      .subscribe({
        next: () => this.cargarProductos(),
        error: () => this.error.set('No se pudo eliminar el producto'),
      });
  }

  puedeGestionarProductos(): boolean {
    return this.auth.hasAnyRole(['ROLE_ADMIN', 'ADMIN']);
  }

  nombreCategoria(idCategoria: number): string {
    return this.categorias().find(categoria => categoria.id === idCategoria)?.nombre ?? `${idCategoria}`;
  }

  private obtenerProductoDesdeFormulario(): ProductoRequest | null {
    const nombre = this.formNombre.trim();
    const descripcion = this.formDescripcion.trim();
    const sku = this.formSku.trim();
    const idCategoria = Number(this.formIdCategoria);
    const precio = Number(this.formPrecio);
    const stock = Number(this.formStock);

    if (!nombre || !sku || !idCategoria || !precio || stock == null || stock < 0) {
      this.error.set('Nombre, SKU, categoría, precio y stock son obligatorios');
      return null;
    }

    this.error.set('');
    return { nombre, descripcion, idCategoria, sku, precio, stock, activo: true };
  }

  private limpiarFormulario() {
    this.formNombre = '';
    this.formDescripcion = '';
    this.formSku = '';
    this.formPrecio = null;
    this.formStock = null;
    this.formIdCategoria = null;
  }
}
