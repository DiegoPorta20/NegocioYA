// Modelo de Cliente - Matches backend Client entity
export interface Cliente {
  id: string;
  companyId: string; // Matches backend
  fullName: string; // Matches backend
  documentNumber?: string; // Matches backend
  email?: string;
  phone?: string; // Matches backend
  address?: string; // Matches backend
  isActive: boolean; // Matches backend
  createdAt: Date; // Matches backend
  updatedAt: Date; // Matches backend
}

// DTO para crear/actualizar cliente
export interface CreateClientDto {
  fullName: string;
  documentNumber?: string;
  email?: string;
  phone?: string;
  address?: string;
  isActive?: boolean;
}

// Backward compatibility - deprecated, use Cliente
export interface ClienteLegacy {
  id: string;
  empresaId: string;
  nombre: string;
  apellido: string;
  email?: string;
  telefono: string;
  direccion?: string;
  documento?: string;
  fechaRegistro: Date;
  activo: boolean;
  notas?: string;
}
