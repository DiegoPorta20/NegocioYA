// Modelo de Cliente
export interface Cliente {
  id: string;
  empresaId: string; // ID de la empresa propietaria
  nombre: string;
  apellido: string;
  email?: string;
  telefono: string;
  direccion?: string;
  documento?: string;
  tipoDocumento?: TipoDocumento;
  fechaNacimiento?: Date;
  fechaRegistro: Date;
  activo: boolean;
  notas?: string;
}

// Tipos de documento
export enum TipoDocumento {
  DNI = 'DNI',
  RUC = 'RUC',
  PASAPORTE = 'Pasaporte',
  CARNET = 'Carnet de Extranjería'
}
