import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { MessageModule } from 'primeng/message';
import { DividerModule } from 'primeng/divider';
import { RippleModule } from 'primeng/ripple';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    ButtonModule,
    InputTextModule,
    PasswordModule,
    MessageModule,
    DividerModule,
    RippleModule
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  email = 'admin@farmaciasanlucas.com';
  password = 'admin123';
  showPassword = signal(false);
  loading = signal(false);
  error = signal<string | null>(null);
  private returnUrl: string;

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    // Obtener la URL de retorno si existe
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';
  }

  togglePassword(): void {
    this.showPassword.update(v => !v);
  }

  onSubmit(): void {
    this.loading.set(true);
    this.error.set(null);

    console.log('🔐 Iniciando login...');
    this.authService.login({
      email: this.email,
      password: this.password
    }).subscribe({
      next: (response) => {
        console.log('✅ Login exitoso, respuesta:', response);
        console.log('👤 Usuario autenticado:', this.authService.getCurrentUser());
        console.log('🔓 Estado de autenticación:', this.authService.getIsAuthenticated());
        console.log('🚀 Navegando a:', this.returnUrl);

        this.loading.set(false);

        // Usar setTimeout para asegurar que Angular termine de procesar los cambios
        setTimeout(() => {
          this.router.navigate([this.returnUrl]).then(success => {
            console.log('✅ Navegación completada:', success);
            if (!success) {
              console.error('❌ La navegación falló');
            }
          }).catch(err => {
            console.error('❌ Error al navegar:', err);
          });
        }, 100);
      },
      error: (err) => {
        this.loading.set(false);
        const errorMessage = err?.error?.message || 'Usuario o contraseña incorrectos';
        this.error.set(errorMessage);
        console.error('❌ Error en login:', err);
      }
    });
  }
}
