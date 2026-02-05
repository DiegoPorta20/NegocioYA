import { Injectable, signal } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { Empresa, EmpresaRegistro } from '../models/empresa.model';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class EmpresaService {
  // Signal para la empresa actual del usuario
  empresaActual = signal<Empresa | null>(null);

  // Mock de empresas para desarrollo
  private mockEmpresas: Empresa[] = [
    {
      id: '1',
      nombre: 'Bodega San Martín',
      ruc: '20123456789',
      razonSocial: 'Bodega San Martín SAC',
      direccion: 'Av. Principal 123, Lima',
      telefono: '987654321',
      email: 'contacto@bodegasanmartin.com',
      rubro: 'Comercio Minorista',
      fechaRegistro: new Date('2024-01-15'),
      plan: 'premium',
      activo: true
    },
    {
      id: '2',
      nombre: 'Ferretería El Constructor',
      ruc: '20987654321',
      razonSocial: 'Ferretería El Constructor EIRL',
      direccion: 'Jr. Los Artesanos 456, Arequipa',
      telefono: '912345678',
      email: 'info@elconstructor.com',
      rubro: 'Ferretería',
      fechaRegistro: new Date('2024-02-20'),
      plan: 'basic',
      activo: true
    }
  ];

  constructor(private apiService: ApiService) {
    this.cargarEmpresaActual();
  }

  // Cargar empresa del localStorage
  cargarEmpresaActual(): void {
    const empresaData = localStorage.getItem('empresa_actual');
    if (empresaData) {
      this.empresaActual.set(JSON.parse(empresaData));
    }
  }

  // Obtener empresa por ID
  obtenerEmpresa(id: string): Observable<Empresa | null> {
    // TODO: Reemplazar con llamada real al backend
    // return this.apiService.get<Empresa>(`/empresas/${id}`);
    
    const empresa = this.mockEmpresas.find(e => e.id === id);
    return of(empresa || null).pipe(delay(300));
  }

  // Registrar nueva empresa
  registrarEmpresa(datos: EmpresaRegistro): Observable<{ empresa: Empresa; token: string }> {
    // TODO: Reemplazar con llamada real al backend
    // return this.apiService.post<{ empresa: Empresa; token: string }>('/empresas/registro', datos);
    
    const nuevaEmpresa: Empresa = {
      id: Date.now().toString(),
      nombre: datos.nombre,
      ruc: datos.ruc,
      razonSocial: datos.nombre,
      direccion: datos.direccion,
      telefono: datos.telefono,
      email: datos.email,
      rubro: datos.rubro,
      fechaRegistro: new Date(),
      plan: 'free',
      activo: true
    };

    this.mockEmpresas.push(nuevaEmpresa);
    
    const mockToken = 'mock_jwt_token_' + nuevaEmpresa.id;
    
    return of({ empresa: nuevaEmpresa, token: mockToken }).pipe(delay(500));
  }

  // Actualizar empresa
  actualizarEmpresa(id: string, datos: Partial<Empresa>): Observable<Empresa> {
    // TODO: Reemplazar con llamada real al backend
    // return this.apiService.put<Empresa>(`/empresas/${id}`, datos);
    
    const index = this.mockEmpresas.findIndex(e => e.id === id);
    if (index !== -1) {
      this.mockEmpresas[index] = { ...this.mockEmpresas[index], ...datos };
      this.empresaActual.set(this.mockEmpresas[index]);
      localStorage.setItem('empresa_actual', JSON.stringify(this.mockEmpresas[index]));
    }
    
    return of(this.mockEmpresas[index]).pipe(delay(300));
  }

  // Establecer empresa actual
  setEmpresaActual(empresa: Empresa): void {
    this.empresaActual.set(empresa);
    localStorage.setItem('empresa_actual', JSON.stringify(empresa));
  }

  // Limpiar empresa actual
  clearEmpresaActual(): void {
    this.empresaActual.set(null);
    localStorage.removeItem('empresa_actual');
  }

  // Obtener ID de empresa actual
  getEmpresaId(): string | null {
    return this.empresaActual()?.id || null;
  }
}
