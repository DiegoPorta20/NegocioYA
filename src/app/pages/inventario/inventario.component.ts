import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductosService } from '../../services/productos.service';
import { Producto } from '../../models/producto.model';

@Component({
  selector: 'app-inventario',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inventario.component.html',
  styleUrls: ['./inventario.component.scss']
})
export class InventarioComponent implements OnInit {
  productos = signal<Producto[]>([]);
  alertasStockBajo = signal<Producto[]>([]);
  mostrarModalStock = false;
  productoSeleccionado: Producto | null = null;
  tipoAjuste: 'entrada' | 'salida' = 'entrada';
  cantidadAjuste = 0;

  constructor(private productosService: ProductosService) {}

  ngOnInit() {
    this.cargarInventario();
  }

  cargarInventario() {
    this.productos.set(this.productosService.getProductos());
    this.alertasStockBajo.set(this.productosService.getProductosStockBajo());
  }

  abrirAjusteStock(producto: Producto) {
    this.productoSeleccionado = producto;
    this.tipoAjuste = 'entrada';
    this.cantidadAjuste = 0;
    this.mostrarModalStock = true;
  }

  calcularNuevoStock(): number {
    if (!this.productoSeleccionado) return 0;

    if (this.tipoAjuste === 'entrada') {
      return this.productoSeleccionado.stock + (this.cantidadAjuste || 0);
    } else {
      return Math.max(0, this.productoSeleccionado.stock - (this.cantidadAjuste || 0));
    }
  }

  confirmarAjuste() {
    if (this.productoSeleccionado && this.cantidadAjuste > 0) {
      const cantidad = this.tipoAjuste === 'entrada' ? this.cantidadAjuste : -this.cantidadAjuste;
      this.productosService.actualizarStock(this.productoSeleccionado.id, cantidad);
      this.cerrarModal();
      this.cargarInventario();
    }
  }

  cerrarModal() {
    this.mostrarModalStock = false;
    this.productoSeleccionado = null;
    this.cantidadAjuste = 0;
  }
}
