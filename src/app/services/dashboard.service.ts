import { Injectable, computed } from '@angular/core';
import { VentasService } from './ventas.service';
import { ProductosService } from './productos.service';
import { DashboardKPIs } from '../models/dashboard.model';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  constructor(
    private ventasService: VentasService,
    private productosService: ProductosService
  ) {}

  getKPIs(): DashboardKPIs {
    const ventasDelDia = this.ventasService.getTotalVentasDelDia();
    const numeroVentas = this.ventasService.getNumeroVentasDelDia();
    const gananciaDiaria = this.ventasService.getGananciaDiaria();
    const productosStockBajo = this.productosService.getProductosStockBajo().length;

    // Simulamos tendencia (en producción vendría de datos históricos)
    const tendenciaVentas = 12.5; // +12.5% vs ayer
    const tendenciaGanancias = 8.3; // +8.3% vs ayer

    return {
      ventasDelDia,
      numeroVentas,
      gananciaDiaria,
      productosStockBajo,
      tendenciaVentas,
      tendenciaGanancias
    };
  }

  getProductosStockBajo() {
    return this.productosService.getProductosStockBajo();
  }

  getVentasRecientes() {
    return this.ventasService.getVentas().slice(0, 5);
  }
}
