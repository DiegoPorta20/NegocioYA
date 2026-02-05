import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from './api.service';
import { EmpresaService } from './empresa.service';
import { Observable, tap } from 'rxjs';
import { Usuario } from '../models/usuario.model';

export interface LoginDto {
  email: string;
  password: string;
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
    this.checkAuthStatus();
  }

  getCurrentUser() {
    return this.currentUser();
  }

  getIsAuthenticated() {
    return this.isAuthenticated();
  }

  login(credentials: LoginDto): Observable<AuthResponse> {
    return this.apiService.post<AuthResponse>('auth/login', credentials).pipe(
      tap(response => {
        localStorage.setItem('token', response.access_token);
        localStorage.setItem('user', JSON.stringify(response.user));
        this.currentUser.set(response.user);
        this.isAuthenticated.set(true);
        
        // Cargar empresa del usuario
        if (response.empresa) {
          this.empresaService.setEmpresaActual({
            id: response.empresa.id,
            nombre: response.empresa.nombre,
            logo: response.empresa.logo,
            fechaRegistro: new Date(),
            plan: 'free',
            activo: true
          });
        }
      })
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUser.set(null);
    this.isAuthenticated.set(false);
    this.empresaService.clearEmpresaActual();
    this.router.navigate(['/login']);
  }

  private checkAuthStatus(): void {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        this.currentUser.set(user);
        this.isAuthenticated.set(true);
        this.empresaService.cargarEmpresaActual();
      } catch (error) {
        this.logout();
      }
    }
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }
}
