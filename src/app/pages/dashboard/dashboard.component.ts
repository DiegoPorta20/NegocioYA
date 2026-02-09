import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DashboardService } from '../../services/dashboard.service';
import { AuthService } from '../../services/auth.service';
import { DashboardStats } from '../../models/dashboard.model';
import { Producto } from '../../models/producto.model';
import { Venta } from '../../models/venta.model';
import { ProductosService } from '../../services/productos.service';
import { VentasService } from '../../services/ventas.service';

import { CardModule } from 'primeng/card';
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { SkeletonModule } from 'primeng/skeleton';
import { DividerModule } from 'primeng/divider';
import { ProgressBarModule } from 'primeng/progressbar';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    ChartModule,
    TableModule,
    TagModule,
    ButtonModule,
    SkeletonModule,
    DividerModule,
    ProgressBarModule,
    TooltipModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  stats = signal<DashboardStats | null>(null);
  productosStockBajo = signal<Producto[]>([]);
  ventasRecientes = signal<Venta[]>([]);
  loading = signal<boolean>(true);
  error = signal<string | null>(null);

  // Chart Data
  salesChartData: any;
  salesChartOptions: any;

  revenueChartData: any;
  revenueChartOptions: any;

  constructor(
    private dashboardService: DashboardService,
    private authService: AuthService,
    private productosService: ProductosService,
    private ventasService: VentasService,
    private router: Router
  ) {
    this.initializeCharts();
  }

  ngOnInit() {
    this.cargarDatos();
  }

  initializeCharts() {
    const documentStyle = getComputedStyle(document.documentElement);
    const textColor = documentStyle.getPropertyValue('--text-color');
    const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary');
    const surfaceBorder = documentStyle.getPropertyValue('--surface-border');

    // Sales Chart (Line Chart) - Los datos se cargan desde el backenToyota Cinecien fell. As. d
    this.salesChartData = null; // Se carga en cargarDatos()

    this.salesChartOptions = {
      maintainAspectRatio: false,
      aspectRatio: 0.6,
      plugins: {
        legend: {
          labels: {
            color: textColor
          }
        }
      },
      scales: {
        x: {
          ticks: {
            color: textColorSecondary
          },
          grid: {
            color: surfaceBorder
          }
        },
        y: {
          ticks: {
            color: textColorSecondary
          },
          grid: {
            color: surfaceBorder
          }
        }
      }
    };

    // Revenue Chart (Bar Chart) - Los datos se cargan desde el backend
    this.revenueChartData = null; // Se carga en cargarDatos()

    this.revenueChartOptions = {
      maintainAspectRatio: false,
      aspectRatio: 0.8,
      plugins: {
        legend: {
          labels: {
            color: textColor
          }
        }
      },
      scales: {
        x: {
          ticks: {
            color: textColorSecondary,
            font: {
              weight: 500
            }
          },
          grid: {
            display: false,
            drawBorder: false
          }
        },
        y: {
          ticks: {
            color: textColorSecondary
          },
          grid: {
            color: surfaceBorder,
            drawBorder: false
          }
        }
      }
    };
  }

  cargarDatos() {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser?.companyId) {
      this.error.set('No se pudo obtener la información del usuario');
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    // Cargar estadísticas del dashboard
    this.dashboardService.getDashboardStats(currentUser.companyId).subscribe({
      next: (stats) => {
        this.stats.set(stats);
        this.loading.set(false);
        console.log('Estadísticas cargadas:', stats);
      },
      error: (err) => {
        console.error('Error cargando estadísticas:', err);
        this.error.set('Error al cargar las estadísticas del dashboard');
        this.loading.set(false);
      }
    });

    // Cargar productos con stock bajo
    this.productosService.getProductosStockBajoFromBackend(currentUser.companyId).subscribe({
      next: (productos) => {
        this.productosStockBajo.set(productos.slice(0, 5)); // Top 5
      },
      error: (err) => {
        console.error('Error cargando productos con stock bajo:', err);
      }
    });

    // Cargar ventas recientes
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    this.ventasService.getVentasPorFecha(currentUser.companyId, today, tomorrow).subscribe({
      next: (ventas) => {
        this.ventasRecientes.set(Array.isArray(ventas) ? ventas.slice(0, 5) : []);
      },
      error: (err) => {
        console.error('Error cargando ventas recientes:', err);
        this.ventasRecientes.set([]);
      }
    });

    // Cargar datos del gráfico de ingresos mensuales
    this.dashboardService.getMonthlyRevenueChart(6).subscribe({
      next: (chartData) => {
        this.revenueChartData = chartData;
        console.log('Datos del gráfico de ingresos cargados:', chartData);
      },
      error: (err) => {
        console.error('Error cargando datos del gráfico de ingresos:', err);
      }
    });

    // Cargar datos del gráfico de ventas semanales
    this.dashboardService.getWeeklySalesChart().subscribe({
      next: (chartData) => {
        this.salesChartData = chartData;
        console.log('Datos del gráfico de ventas semanales cargados:', chartData);
      },
      error: (err) => {
        console.error('Error cargando datos del gráfico de ventas semanales:', err);
      }
    });

    console.log(this.stats());
  }

  formatearHora(fecha: Date): string {
    return new Date(fecha).toLocaleTimeString('es-PE', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getSeverity(stock: number, minStock: number): any {
    if (stock === 0) return 'danger';
    if (stock < minStock / 2) return 'danger';
    if (stock <= minStock) return 'warning';
    return 'success';
  }

  getStockLabel(stock: number, minStock: number): string {
    if (stock === 0) return 'SIN STOCK';
    if (stock < minStock / 2) return 'CRÍTICO';
    if (stock <= minStock) return 'BAJO';
    return 'NORMAL';
  }

  navegarA(ruta: string): void {
    this.router.navigate([ruta]);
  }

  toNumber(value: any): number {
    return parseFloat(value) || 0;
  }
}
