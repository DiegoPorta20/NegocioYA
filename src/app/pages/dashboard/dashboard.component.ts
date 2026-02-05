import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../services/dashboard.service';
import { DashboardKPIs } from '../../models/dashboard.model';
import { Producto } from '../../models/producto.model';
import { Venta } from '../../models/venta.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  kpis = signal<DashboardKPIs>({
    ventasDelDia: 0,
    numeroVentas: 0,
    gananciaDiaria: 0,
    productosStockBajo: 0,
    tendenciaVentas: 0,
    tendenciaGanancias: 0
  });

  productosStockBajo = signal<Producto[]>([]);
  ventasRecientes = signal<Venta[]>([]);

  constructor(private dashboardService: DashboardService) {}

  ngOnInit() {
    this.cargarDatos();
  }

  cargarDatos() {
    this.kpis.set(this.dashboardService.getKPIs());
    this.productosStockBajo.set(this.dashboardService.getProductosStockBajo());
    this.ventasRecientes.set(this.dashboardService.getVentasRecientes());
  }

  formatearHora(fecha: Date): string {
    return new Date(fecha).toLocaleTimeString('es-PE', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
