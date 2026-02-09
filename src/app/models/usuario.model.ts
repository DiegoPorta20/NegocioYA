// Modelo de Usuario - Matches backend User entity
export interface Usuario {
  id: string;
  email: string;
  fullName: string; // Matches backend
  roleId: string; // Matches backend
  roleName?: string; // Nombre del rol desde backend (ADMIN, CASHIER, etc.)
  companyId: string; // Matches backend
  isActive: boolean; // Matches backend
  createdAt: Date; // Matches backend
  updatedAt: Date; // Matches backend
  role?: {
    id: string;
    name: string;
    displayName: string;
  };
}

// DTO para crear usuario
export interface CreateUserDto {
  email: string;
  fullName: string;
  password: string;
  roleId: string;
  companyId: string;
}

// DTO para actualizar usuario
export interface UpdateUserDto {
  email?: string;
  fullName?: string;
  password?: string;
  roleId?: string;
  isActive?: boolean;
}

// Legacy compatibility
export interface UsuarioLogin {
  email: string;
  password: string;
}

export interface UsuarioRegistro {
  nombre: string;
  email: string;
  password: string;
  rol: 'admin' | 'vendedor' | 'cajero' | 'gerente';
  telefono?: string;
}
