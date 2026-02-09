// Modelo de Producto - Matches backend Product entity
export interface Producto {
  id: string;
  companyId: string; // Matches backend
  name: string; // Matches backend
  description?: string; // Matches backend
  sku?: string; // Matches backend
  barcode?: string; // Matches backend
  purchasePrice: number; // Matches backend
  salePrice: number; // Matches backend
  stock: number;
  minStock: number; // Matches backend
  category?: string; // Matches backend
  unit?: string; // Matches backend (unidad, kg, litro)
  imageUrl?: string; // Matches backend
  isActive: boolean; // Matches backend
  createdAt: Date; // Matches backend
  updatedAt: Date; // Matches backend
  // Computed properties
  profit?: number;
  profitPercentage?: number;
  isLowStock?: boolean;
}

// DTO para crear/actualizar producto
export interface CreateProductDto {
  name: string;
  description?: string;
  sku?: string;
  barcode?: string;
  purchasePrice: number;
  salePrice: number;
  stock: number;
  minStock?: number;
  category?: string;
  unit?: string;
  imageUrl?: string;
  isActive?: boolean;
}

// Categorías de productos
export enum CategoriaProducto {
  ALIMENTOS = 'Alimentos',
  BEBIDAS = 'Bebidas',
  LIMPIEZA = 'Limpieza',
  HIGIENE = 'Higiene Personal',
  ELECTRONICA = 'Electrónica',
  ROPA = 'Ropa',
  OTROS = 'Otros'
}
