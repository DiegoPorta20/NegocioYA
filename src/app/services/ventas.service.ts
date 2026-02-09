import { Injectable, signal } from '@angular/core';
import { firstValueFrom, map } from 'rxjs';
import { Venta, ItemVenta, PaymentMethod, SaleStatus, CreateSaleDto } from '../models/venta.model';
import { ProductosService } from './productos.service';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class VentasService {
  private ventas = signal<Venta[]>([]);

  constructor(
    private productosService: ProductosService,
    private apiService: ApiService
  ) {}

  /**
   * Carga ventas desde el backend
   * Endpoint: GET /sales?companyId=xxx&startDate=xxx&endDate=xxx&userId=xxx&clientId=xxx
   */
  async cargarVentas(
    companyId: string,
    startDate?: Date,
    endDate?: Date,
    userId?: string,
    clientId?: string
  ): Promise<void> {
    try {
      const params = new URLSearchParams({ companyId });
      if (startDate) params.append('startDate', startDate.toISOString());
      if (endDate) params.append('endDate', endDate.toISOString());
      if (userId) params.append('userId', userId);
      if (clientId) params.append('clientId', clientId);

      const response = await firstValueFrom(
        this.apiService.get<any>(`sales?${params.toString()}`)
      );
      // Manejar respuesta con o sin wrapper
      const ventas = Array.isArray(response) ? response : (response.data || response);
      this.ventas.set(Array.isArray(ventas) ? ventas : []);
    } catch (error) {
      console.error('Error cargando ventas del backend:', error);
      this.ventas.set([]);
      throw error;
    }
  }

  getVentas() {
    return this.ventas();
  }

  /**
   * Obtiene ventas desde el backend con filtros
   * Endpoint: GET /sales?companyId=xxx&startDate=xxx&endDate=xxx
   */
  getVentasPorFecha(companyId: string, startDate: Date, endDate: Date) {
    const params = new URLSearchParams({
      companyId,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString()
    });
    return this.apiService.get<any>(`sales?${params.toString()}`).pipe(
      map(response => response.data || response)
    );
  }

  getVentasDelDia(): Venta[] {
    const today = new Date();
    return this.ventas().filter(v => {
      const ventaFecha = new Date(v.createdAt);
      return ventaFecha.toDateString() === today.toDateString();
    });
  }

  getTotalVentasDelDia(): number {
    return this.getVentasDelDia().reduce((sum, v) => sum + (v.total ?? 0), 0);
  }

  getNumeroVentasDelDia(): number {
    return this.getVentasDelDia().length;
  }

  getGananciaDiaria(): number {
    const ventasHoy = this.getVentasDelDia();
    return ventasHoy.reduce((ganancia, venta) => {
      const gananciaVenta = venta.details.reduce((sum: number, item: any) => {
        const producto = this.productosService.getProductoPorId(item.productId);
        if (producto) {
          const gananciaItem = (item.unitPrice - producto.purchasePrice) * item.quantity;
          return sum + gananciaItem;
        }
        return sum;
      }, 0);
      return ganancia + gananciaVenta;
    }, 0);
  }

  /**
   * Registra una nueva venta
   * Endpoint: POST /sales (userId y companyId se obtienen del usuario autenticado en el backend)
   */
  async registrarVenta(createSaleDto: CreateSaleDto): Promise<Venta> {
    try {
      const response = await firstValueFrom(
        this.apiService.post<any>('sales', createSaleDto)
      );
      // Manejar respuesta con o sin wrapper
      const nuevaVenta = response.data || response;
      this.ventas.update(ventas => [nuevaVenta, ...ventas]);

      // Actualizar stock de productos localmente
      createSaleDto.details.forEach((item) => {
        this.productosService.actualizarStock(item.productId, -item.quantity);
      });

      return nuevaVenta;
    } catch (error) {
      console.error('Error registrando venta:', error);
      throw error;
    }
  }

  /**
   * Cancela una venta existente
   * Endpoint: POST /sales/:id/cancel
   */
  async cancelarVenta(id: string): Promise<void> {
    const venta = this.ventas().find(v => v.id === id);
    if (venta) {
      try {
        await firstValueFrom(
          this.apiService.post<Venta>(`sales/${id}/cancel`, {})
        );

        // Devolver stock localmente
        venta.details.forEach((item: any) => {
          this.productosService.actualizarStock(item.productId, item.quantity);
        });

        this.ventas.update(ventas =>
          ventas.map(v => v.id === id ? { ...v, status: SaleStatus.CANCELLED } : v)
        );
      } catch (error) {
        console.error('Error cancelando venta:', error);
        throw error;
      }
    }
  }
}
