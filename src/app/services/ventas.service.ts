import { Injectable, signal } from '@angular/core';
import { Venta, ItemVenta, MetodoPago, EstadoVenta } from '../models/venta.model';
import { ProductosService } from './productos.service';

@Injectable({
  providedIn: 'root'
})
export class VentasService {
  private ventas = signal<Venta[]>([]);

  constructor(private productosService: ProductosService) {
    this.ventas.set(this.generarVentasMock());
  }

  getVentas() {
    return this.ventas();
  }

  getVentasPorFecha(fecha: Date): Venta[] {
    return this.ventas().filter(v => {
      const ventaFecha = new Date(v.fecha);
      return ventaFecha.toDateString() === fecha.toDateString();
    });
  }

  getVentasDelDia(): Venta[] {
    return this.getVentasPorFecha(new Date());
  }

  getTotalVentasDelDia(): number {
    return this.getVentasDelDia().reduce((sum, v) => sum + v.total, 0);
  }

  getNumeroVentasDelDia(): number {
    return this.getVentasDelDia().length;
  }

  getGananciaDiaria(): number {
    const ventasHoy = this.getVentasDelDia();
    return ventasHoy.reduce((ganancia, venta) => {
      const gananciaVenta = venta.items.reduce((sum, item) => {
        const producto = this.productosService.getProductoPorId(item.producto.id);
        if (producto) {
          const gananciaItem = (item.precioUnitario - producto.precioCompra) * item.cantidad;
          return sum + gananciaItem;
        }
        return sum;
      }, 0);
      return ganancia + gananciaVenta;
    }, 0);
  }

  registrarVenta(venta: Venta): void {
    // Actualizar stock de productos
    venta.items.forEach(item => {
      this.productosService.actualizarStock(item.producto.id, -item.cantidad);
    });

    this.ventas.update(ventas => [venta, ...ventas]);
  }

  cancelarVenta(id: string): void {
    const venta = this.ventas().find(v => v.id === id);
    if (venta) {
      // Devolver stock
      venta.items.forEach(item => {
        this.productosService.actualizarStock(item.producto.id, item.cantidad);
      });

      this.ventas.update(ventas =>
        ventas.map(v => v.id === id ? { ...v, estado: EstadoVenta.CANCELADA } : v)
      );
    }
  }

  private generarVentasMock(): Venta[] {
    const hoy = new Date();
    const productos = this.productosService.getProductos();

    return [
      {
        id: 'V001',
        empresaId: '1',
        numero: 'V-2026-001',
        fecha: hoy,
        items: [
          {
            producto: productos[0],
            cantidad: 2,
            precioUnitario: 5.50,
            subtotal: 11.00
          },
          {
            producto: productos[3],
            cantidad: 1,
            precioUnitario: 6.50,
            subtotal: 6.50
          }
        ],
        subtotal: 17.50,
        descuento: 0,
        total: 17.50,
        metodoPago: MetodoPago.EFECTIVO,
        vendedor: 'Usuario',
        estado: EstadoVenta.COMPLETADA
      },
      {
        id: 'V002',
        empresaId: '1',
        numero: 'V-2026-002',
        fecha: hoy,
        items: [
          {
            producto: productos[1],
            cantidad: 3,
            precioUnitario: 4.20,
            subtotal: 12.60
          }
        ],
        subtotal: 12.60,
        descuento: 0,
        total: 12.60,
        metodoPago: MetodoPago.TARJETA,
        vendedor: 'Usuario',
        estado: EstadoVenta.COMPLETADA
      },
      {
        id: 'V003',
        empresaId: '1',
        numero: 'V-2026-003',
        fecha: hoy,
        items: [
          {
            producto: productos[4],
            cantidad: 1,
            precioUnitario: 18.90,
            subtotal: 18.90
          },
          {
            producto: productos[2],
            cantidad: 2,
            precioUnitario: 12.90,
            subtotal: 25.80
          }
        ],
        subtotal: 44.70,
        descuento: 4.70,
        total: 40.00,
        metodoPago: MetodoPago.EFECTIVO,
        vendedor: 'Usuario',
        estado: EstadoVenta.COMPLETADA
      }
    ];
  }
}
