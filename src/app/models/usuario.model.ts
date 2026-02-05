export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  rol: 'admin' | 'vendedor' | 'cajero' | 'gerente';
  empresaId: string; // Empresa a la que pertenece
  activo: boolean;
  avatar?: string;
  telefono?: string;
  fechaCreacion: Date;
}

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
