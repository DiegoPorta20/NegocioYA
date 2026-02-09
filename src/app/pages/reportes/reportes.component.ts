import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ChartModule } from 'primeng/chart';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { TagModule } from 'primeng/tag';
import { DashboardService } from '../../services/dashboard.service';
import { AuthService } from '../../services/auth.service';
import { ProductosService } from '../../services/productos.service';
import { SalesReport } from '../../models/dashboard.model';
import { Producto } from '../../models/producto.model';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    ChartModule,
    ButtonModule,
    DividerModule,
    TagModule
  ],
  templateUrl: './reportes.component.html',
  styleUrls: ['./reportes.component.scss']
})
export class ReportesComponent implements OnInit {
  salesReport = signal<SalesReport | null>(null);
  productosStockBajo = signal<Producto[]>([]);
  loading = signal<boolean>(false);
  error = signal<string | null>(null);

  // Chart Data
  salesTrendData = computed(() => {
    const report = this.salesReport();
    if (!report || !report.salesByDay) return null;

    return {
      labels: report.salesByDay.map(d => new Date(d.date).toLocaleDateString('es-PE', { month: 'short', day: 'numeric' })),
      datasets: [
        {
          label: 'Ingresos',
          data: report.salesByDay.map(d => d.revenue || 0),
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4,
          fill: true
        }
      ]
    };
  });

  productSalesData = computed(() => {
    const report = this.salesReport();
    if (!report || !report.topProducts) return null;

    const top5 = report.topProducts.slice(0, 5);
    return {
      labels: top5.map(p => p.productName),
      datasets: [{
        data: top5.map(p => p.revenue || 0),
        backgroundColor: [
          '#3b82f6',
          '#4facfe',
          '#43e97b',
          '#fa709a',
          '#fee140'
        ]
      }]
    };
  });

  categoryDistributionData = computed(() => {
    const report = this.salesReport();
    if (!report || !report.topProducts) return null;

    // Agrupar productos por categoría
    const categoryMap = new Map<string, number>();
    report.topProducts.forEach(p => {
      const category = p.productName.split(' ')[0]; // Asumiendo primera palabra es categoría
      categoryMap.set(category, (categoryMap.get(category) || 0) + (p.revenue || 0));
    });

    return {
      labels: Array.from(categoryMap.keys()),
      datasets: [{
        data: Array.from(categoryMap.values()),
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(79, 172, 254, 0.8)',
          'rgba(67, 233, 123, 0.8)',
          'rgba(250, 112, 154, 0.8)',
          'rgba(254, 225, 64, 0.8)'
        ]
      }]
    };
  });

  // Chart Options
  lineChartOptions = {
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    }
  };

  doughnutChartOptions = {
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const
      }
    }
  };

  barChartOptions = {
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true
      },
      x: {
        grid: {
          display: false
        }
      }
    }
  };

  startDate: Date;
  endDate: Date;

  constructor(
    private dashboardService: DashboardService,
    private authService: AuthService,
    private productosService: ProductosService
  ) {
    this.endDate = new Date();
    this.startDate = new Date();
    this.startDate.setDate(this.startDate.getDate() - 30);
  }

  ngOnInit() {
    this.cargarDatos();
  }

  cargarDatos() {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser?.companyId) {
      this.error.set('No se pudo obtener la información del usuario');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.dashboardService.getSalesReport(
      currentUser.companyId,
      this.startDate,
      this.endDate
    ).subscribe({
      next: (report) => {
        this.salesReport.set(report);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error cargando reporte de ventas:', err);
        this.error.set('Error al cargar el reporte de ventas');
        this.loading.set(false);
      }
    });

    this.productosService.getProductosStockBajoFromBackend(currentUser.companyId).subscribe({
      next: (productos) => {
        this.productosStockBajo.set(productos);
      },
      error: (err) => {
        console.error('Error cargando productos con stock bajo:', err);
      }
    });
  }
}
