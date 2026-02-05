export interface Empresa {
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
