// KPIs del Dashboard
export interface DashboardKPIs {
  ventasDelDia: number;
  numeroVentas: number;
  gananciaDiaria: number;
  productosStockBajo: number;
  tendenciaVentas: number; // Porcentaje de cambio vs día anterior
  tendenciaGanancias: number;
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
