import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable, map } from 'rxjs';
import { DashboardStats, SalesReport } from '../models/dashboard.model';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  constructor(private apiService: ApiService) {}

  /**
   * Obtiene las estadísticas del dashboard para la empresa del usuario
   * Endpoint: GET /dashboard/stats
   */
  getDashboardStats(companyId: string): Observable<DashboardStats> {
    return this.apiService.get<any>(`dashboard/stats?companyId=${companyId}`).pipe(
      map(response => response.data || response)
    );
  }

  /**
   * Obtiene los datos del gráfico de ingresos y ganancias mensuales
   * Endpoint: GET /dashboard/charts/monthly-revenue
   */
  getMonthlyRevenueChart(months: number = 6): Observable<any> {
    return this.apiService.get<any>(`dashboard/charts/monthly-revenue?months=${months}`).pipe(
      map(response => response.data || response)
    );
  }

  /**
   * Obtiene los datos del gráfico de ventas de la semana actual
   * Endpoint: GET /dashboard/charts/weekly-sales
   */
  getWeeklySalesChart(): Observable<any> {
    return this.apiService.get<any>('dashboard/charts/weekly-sales').pipe(
      map(response => response.data || response)
    );
  }

  /**
   * Obtiene el reporte de ventas para un rango de fechas
   * Calcula el reporte a partir de las ventas obtenidas del endpoint /sales
   * @param companyId ID de la empresa
   * @param startDate Fecha de inicio
   * @param endDate Fecha de fin
   */
  getSalesReport(
    companyId: string,
    startDate: Date,
    endDate: Date
  ): Observable<SalesReport> {
    const params = new URLSearchParams({
      companyId,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString()
    });

    return this.apiService.get<any>(`sales?${params.toString()}`).pipe(
      map(response => {
        // Normalizar respuesta (puede venir con o sin wrapper)
        const ventas = Array.isArray(response) ? response : (response.data || []);

        if (!Array.isArray(ventas)) {
          return {
            totalSales: 0,
            totalRevenue: 0,
            totalProfit: 0,
            salesByDay: [],
            topProducts: []
          };
        }

        // Calcular totales
        const totalSales = ventas.length;
        const totalRevenue = ventas.reduce((sum: number, v: any) => sum + (v.total || 0), 0);
        const totalProfit = ventas.reduce((sum: number, v: any) => sum + (v.profit || 0), 0);

        // Agrupar ventas por día
        const ventasPorDia = new Map<string, { sales: number; revenue: number }>();
        ventas.forEach((v: any) => {
          const fecha = new Date(v.createdAt).toISOString().split('T')[0];
          const current = ventasPorDia.get(fecha) || { sales: 0, revenue: 0 };
          ventasPorDia.set(fecha, {
            sales: current.sales + 1,
            revenue: current.revenue + (v.total || 0)
          });
        });

        const salesByDay = Array.from(ventasPorDia.entries()).map(([date, data]) => ({
          date,
          sales: data.sales,
          revenue: data.revenue
        }));

        // Calcular productos más vendidos
        const productosMap = new Map<string, { quantity: number; revenue: number }>();
        ventas.forEach((v: any) => {
          const items = v.details || v.items || [];
          if (Array.isArray(items)) {
            items.forEach((item: any) => {
              const current = productosMap.get(item.productName) || { quantity: 0, revenue: 0 };
              productosMap.set(item.productName, {
                quantity: current.quantity + (item.quantity || 0),
                revenue: current.revenue + (item.subtotal || 0)
              });
            });
          }
        });

        const topProducts = Array.from(productosMap.entries())
          .map(([productName, data]) => ({
            productName,
            quantity: data.quantity,
            revenue: data.revenue
          }))
          .sort((a, b) => b.revenue - a.revenue)
          .slice(0, 10);

        return {
          totalSales,
          totalRevenue,
          totalProfit,
          salesByDay,
          topProducts
        };
      })
    );
  }
}
