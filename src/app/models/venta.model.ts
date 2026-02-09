import { Producto } from './producto.model';
import { Cliente } from './cliente.model';

// Sale Detail - Matches backend SaleDetail entity
export interface SaleDetail {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  purchasePrice: number;
  subtotal: number;
  profit?: number;
}

// Modelo de Venta - Matches backend Sale entity
export interface Venta {
  id: string;
  companyId: string; // Matches backend
  saleNumber: string; // Matches backend
  subtotal?: number;
  discount?: number; // Matches backend
  tax?: number; // Matches backend
  total?: number;
  paymentMethod: PaymentMethod; // Matches backend
  status: SaleStatus; // Matches backend
  notes?: string; // Matches backend
  userId: string;
  clientId?: string;
  details: SaleDetail[]; // Matches backend
  createdAt: Date;
  updatedAt: Date;
  profit?: number;
}

// DTO para crear venta
export interface CreateSaleDetailDto {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface CreateSaleDto {
  details: CreateSaleDetailDto[];
  discount?: number;
  tax?: number;
  paymentMethod: PaymentMethod;
  clientId?: string;
  notes?: string;
}

// Payment Methods - Matches backend enum
export enum PaymentMethod {
  CASH = 'cash',
  CARD = 'card',
  TRANSFER = 'transfer',
  CREDIT = 'credit'
}

// Sale Status - Matches backend enum
export enum SaleStatus {
  COMPLETED = 'completed',
  PENDING = 'pending',
  CANCELLED = 'cancelled'
}

// Legacy compatibility
export interface ItemVenta {
  producto: Producto;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export enum MetodoPago {
  EFECTIVO = 'Efectivo',
  TARJETA = 'Tarjeta',
  TRANSFERENCIA = 'Transferencia',
  CREDITO = 'Crédito'
}

export enum EstadoVenta {
  COMPLETADA = 'Completada',
  PENDIENTE = 'Pendiente',
  CANCELADA = 'Cancelada'
}
