import { Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { Empresa, EmpresaRegistro } from '../models/empresa.model';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class EmpresaService {
  // Signal para la empresa actual del usuario
  empresaActual = signal<Empresa | null>(null);

  constructor(private apiService: ApiService) {
    this.cargarEmpresaActual();
  }

  // Cargar empresa del localStorage
  cargarEmpresaActual(): void {
    const empresaData = localStorage.getItem('empresa');
    if (empresaData) {
      try {
        this.empresaActual.set(JSON.parse(empresaData));
      } catch (error) {
        console.error('Error parsing empresa data:', error);
        localStorage.removeItem('empresa');
      }
    }
  }

  /**
   * Obtener empresa por ID desde el backend
   * Endpoint: GET /companies/:id
   */
  obtenerEmpresa(id: string): Observable<Empresa> {
    return this.apiService.get<Empresa>(`companies/${id}`);
  }

  /**
   * Registrar nueva empresa
   * Endpoint: POST /companies
   */
  registrarEmpresa(datos: EmpresaRegistro): Observable<{ empresa: Empresa; token: string }> {
    return this.apiService.post<{ empresa: Empresa; token: string }>('companies', datos);
  }

  /**
   * Actualizar empresa
   * Endpoint: PATCH /companies/:id
   */
  actualizarEmpresa(id: string, datos: Partial<Empresa>): Observable<Empresa> {
    return this.apiService.patch<Empresa>(`companies/${id}`, datos);
  }

  // Establecer empresa actual
  setEmpresaActual(empresa: Empresa): void {
    this.empresaActual.set(empresa);
    localStorage.setItem('empresa', JSON.stringify(empresa));
  }

  // Limpiar empresa actual
  clearEmpresaActual(): void {
    this.empresaActual.set(null);
    localStorage.removeItem('empresa');
  }

  // Obtener ID de empresa actual
  getEmpresaId(): string | null {
    return this.empresaActual()?.id || null;
  }
}
