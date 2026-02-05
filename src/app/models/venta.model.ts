import { Producto } from './producto.model';
import { Cliente } from './cliente.model';

// Ítem de venta
export interface ItemVenta {
  producto: Producto;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

// Modelo de Venta
export interface Venta {
  id: string;
  empresaId: string; // ID de la empresa propietaria
  numero: string;
  fecha: Date;
  items: ItemVenta[];
  subtotal: number;
  descuento: number;
  total: number;
  metodoPago: MetodoPago;
  cliente?: Cliente;
  vendedor: string;
  estado: EstadoVenta;
  notas?: string;
}

// Métodos de pago
export enum MetodoPago {
  EFECTIVO = 'Efectivo',
  TARJETA = 'Tarjeta',
  TRANSFERENCIA = 'Transferencia',
  CREDITO = 'Crédito'
}

// Estados de venta
export enum EstadoVenta {
  COMPLETADA = 'Completada',
  PENDIENTE = 'Pendiente',
  CANCELADA = 'Cancelada'
}
