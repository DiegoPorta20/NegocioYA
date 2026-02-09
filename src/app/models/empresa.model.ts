// Modelo de Empresa - Matches backend Company entity
export interface Empresa {
  id: string;
  name: string; // Matches backend
  businessId?: string; // Matches backend (RUC, NIT, RFC)
  email?: string;
  phone?: string; // Matches backend
  address?: string; // Matches backend
  logo?: string;
  industry?: string; // Matches backend (retail, restaurant, services)
  isActive: boolean; // Matches backend
  subscriptionEndsAt?: Date; // Matches backend
  createdAt: Date; // Matches backend
  updatedAt: Date; // Matches backend
}

// DTO para crear/actualizar empresa
export interface CreateCompanyDto {
  name: string;
  businessId?: string;
  email?: string;
  phone?: string;
  address?: string;
  logo?: string;
  industry?: string;
}

export interface UpdateCompanyDto extends Partial<CreateCompanyDto> {
  isActive?: boolean;
  subscriptionEndsAt?: Date;
}

// Legacy compatibility
export interface EmpresaLegacy {
  id: string;
  nombre: string;
  ruc?: string;
  razonSocial?: string;
  direccion?: string;
  telefono?: string;
  email?: string;
  logo?: string;
  rubro?: string;
  fechaRegistro: Date;
  plan: 'free' | 'basic' | 'premium';
  activo: boolean;
}

export interface EmpresaRegistro {
  nombre: string;
  ruc?: string;
  email: string;
  telefono?: string;
  direccion?: string;
  rubro?: string;
  // Datos del usuario administrador
  nombreUsuario: string;
  emailUsuario: string;
  password: string;
}
