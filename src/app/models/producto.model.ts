// Modelo de Producto
export interface Producto {
  id: string;
  empresaId: string; // ID de la empresa propietaria
  nombre: string;
  descripcion: string;
  codigo: string;
  precio: number;
  precioCompra: number;
  stock: number;
  stockMinimo: number;
  categoria: string;
  imagen?: string;
  activo: boolean;
  fechaCreacion: Date;
  fechaActualizacion: Date;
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
