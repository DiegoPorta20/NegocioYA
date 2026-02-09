import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from './api.service';
import { EmpresaService } from './empresa.service';
import { Observable, tap, switchMap } from 'rxjs';
import { Usuario } from '../models/usuario.model';

export interface LoginDto {
  email: string;
  password: string;
}

// Interfaz para el usuario que viene del backend
interface BackendUser {
  id: string;
  email: string;
  fullName: string;
  role: string; // Nombre del rol: 'ADMIN', 'CASHIER', 'MANAGER'
  companyId: string;
}

// Interfaz para la respuesta del login del backend con wrapper
interface BackendLoginResponse {
  success: boolean;
  data: {
    access_token: string;
    user: BackendUser;
  };
  timestamp: string;
}

// Interfaz alternativa para respuesta directa (sin wrapper)
interface DirectLoginResponse {
  access_token: string;
  user: BackendUser;
}

export interface AuthResponse {
  access_token: string;
  user: Usuario;
  empresa: {
    id: string;
    nombre: string;
    logo?: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUser = signal<Usuario | null>(null);
  private isAuthenticated = signal<boolean>(false);

  constructor(
    private apiService: ApiService,
    private empresaService: EmpresaService,
    private router: Router
  ) {
    // Inicializar estado de autenticación inmediatamente desde localStorage
    this.initializeAuthState();
  }

  private initializeAuthState(): void {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    const empresaStr = localStorage.getItem('empresa');

    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        this.currentUser.set(user);
        this.isAuthenticated.set(true);

        // Cargar empresa si existe
        if (empresaStr) {
          try {
            const empresa = JSON.parse(empresaStr);
            this.empresaService.setEmpresaActual(empresa);
          } catch (error) {
            console.error('Error parsing empresa:', error);
          }
        }
      } catch (error) {
        console.error('Error initializing auth state:', error);
        this.clearAuthData();
      }
    }
  }

  private clearAuthData(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('empresa');
    this.currentUser.set(null);
    this.isAuthenticated.set(false);
    this.empresaService.clearEmpresaActual();
  }

  getCurrentUser() {
    return this.currentUser();
  }

  getIsAuthenticated() {
    return this.isAuthenticated();
  }

  private mapBackendUserToUsuario(backendUser: BackendUser): Usuario {
    // Validar que backendUser tenga las propiedades necesarias
    if (!backendUser) {
      throw new Error('Usuario del backend es null o undefined');
    }

    if (!backendUser.id || !backendUser.email || !backendUser.fullName) {
      console.error('Usuario del backend incompleto:', backendUser);
      throw new Error('Datos de usuario incompletos');
    }

    // Mapear el role string del backend a roleId
    // Por ahora usamos el mismo valor para roleId
    return {
      id: backendUser.id,
      fullName: backendUser.fullName,
      email: backendUser.email,
      roleId: backendUser.role || 'CASHIER', // Valor por defecto si no viene el rol
      roleName: backendUser.role || 'CASHIER', // Guardar el nombre del rol
      companyId: backendUser.companyId || '',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  login(credentials: LoginDto): Observable<any> {
    return this.apiService.post<any>('auth/login', credentials).pipe(
      tap(response => {
        console.log('📥 Login response completa:', response);

        // Manejar diferentes estructuras de respuesta
        let access_token: string;
        let backendUser: BackendUser;

        // Caso 1: Respuesta con wrapper { success, data: { access_token, user } }
        if (response.data && response.data.access_token && response.data.user) {
          console.log('✅ Usando estructura con wrapper data');
          access_token = response.data.access_token;
          backendUser = response.data.user;
        }
        // Caso 2: Respuesta directa { access_token, user }
        else if (response.access_token && response.user) {
          console.log('✅ Usando estructura directa');
          access_token = response.access_token;
          backendUser = response.user;
        }
        // Caso 3: Estructura no reconocida
        else {
          console.error('❌ Estructura de respuesta no reconocida:', response);
          throw new Error('Respuesta del servidor inválida');
        }

        console.log('🔑 Token recibido:', access_token.substring(0, 20) + '...');
        console.log('👤 Usuario del backend:', backendUser);

        // Mapear usuario del backend a nuestro modelo
        const usuario = this.mapBackendUserToUsuario(backendUser);
        console.log('👤 Usuario mapeado:', usuario);

        // Guardar en localStorage
        localStorage.setItem('token', access_token);
        localStorage.setItem('user', JSON.stringify(usuario));
        console.log('💾 Token y usuario guardados en localStorage');

        // Actualizar signals
        this.currentUser.set(usuario);
        this.isAuthenticated.set(true);
        console.log('✅ Signals actualizados - isAuthenticated:', this.isAuthenticated());

        // Guardar empresa temporal (solo ID) - se cargará completa después
        const empresaTemp = {
          id: backendUser.companyId,
          name: 'Mi Empresa', // Placeholder
          email: '',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        };

        localStorage.setItem('empresa', JSON.stringify(empresaTemp));
        this.empresaService.setEmpresaActual(empresaTemp);
        console.log('🏢 Empresa temporal configurada');
      })
    );
  }

  logout(): void {
    this.clearAuthData();
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }
}
