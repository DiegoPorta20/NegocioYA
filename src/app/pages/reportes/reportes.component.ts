import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VentasService } from '../../services/ventas.service';
import { ProductosService } from '../../services/productos.service';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reportes.component.html',
  styleUrls: ['./reportes.component.scss']
})
export class ReportesComponent implements OnInit {
  ventas = signal<any[]>([]);
  ventasTotales = signal(0);
  numeroVentas = signal(0);
  ticketPromedio = signal(0);
  productosVendidos = signal(0);
  productosMasVendidos = signal<any[]>([]);
  productosStockBajo = signal<any[]>([]);

  constructor(
    private ventasService: VentasService,
    private productosService: ProductosService
  ) {}

  ngOnInit() {
    this.cargarDatos();
  }

  cargarDatos() {
    const todasVentas = this.ventasService.getVentas();
    this.ventas.set(todasVentas);

    const total = todasVentas.reduce((sum, v) => sum + v.total, 0);
    this.ventasTotales.set(total);
    this.numeroVentas.set(todasVentas.length);
    this.ticketPromedio.set(todasVentas.length > 0 ? total / todasVentas.length : 0);

    const totalProductos = todasVentas.reduce((sum, v) =>
      sum + v.items.reduce((itemSum, item) => itemSum + item.cantidad, 0), 0
    );
    this.productosVendidos.set(totalProductos);

    // Calcular productos más vendidos
    const productosMap = new Map();
    todasVentas.forEach(venta => {
      venta.items.forEach(item => {
        const id = item.producto.id;
        if (productosMap.has(id)) {
          const existing = productosMap.get(id);
          existing.cantidadVendida += item.cantidad;
          existing.totalVentas += item.subtotal;
        } else {
          productosMap.set(id, {
            id,
            nombre: item.producto.nombre,
            cantidadVendida: item.cantidad,
            totalVentas: item.subtotal
          });
        }
      });
    });

    const ranking = Array.from(productosMap.values())
      .sort((a, b) => b.cantidadVendida - a.cantidadVendida)
      .slice(0, 5);
    this.productosMasVendidos.set(ranking);

    this.productosStockBajo.set(this.productosService.getProductosStockBajo());
  }

  formatearFecha(fecha: Date): string {
    return new Date(fecha).toLocaleDateString('es-PE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
