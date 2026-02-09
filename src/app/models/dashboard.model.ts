// KPIs del Dashboard
export interface DashboardKPIs {
  ventasDelDia: number;
  numeroVentas: number;
  gananciaDiaria: number;
  productosStockBajo: number;
  tendenciaVentas: number; // Porcentaje de cambio vs día anterior
  tendenciaGanancias: number;
}

// Estadísticas del dashboard desde el backend
export interface DashboardStats {
  todaySales?: number;
  todayRevenue?: number;
  todayProfit?: number;
  lowStockProducts?: number;
  totalProducts?: number;
  totalClients?: number;
}

// Reporte de ventas desde el backend
export interface SalesReport {
  totalSales?: number;
  totalRevenue?: number;
  totalProfit?: number;
  salesByDay?: { date: string; sales?: number; revenue?: number }[];
  topProducts?: { productName: string; quantity?: number; revenue?: number }[];
}

// Datos para gráficos
export interface VentasPorDia {
  fecha: Date;
  total: number;
  cantidad: number;
}

export interface ProductoMasVendido {
  producto: string;
  cantidad: number;
  total: number;
}

export interface VentasPorCategoria {
  categoria: string;
  total: number;
  porcentaje: number;
}
