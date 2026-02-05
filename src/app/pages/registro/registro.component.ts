import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatStepperModule } from '@angular/material/stepper';
import { EmpresaService } from '../../services/empresa.service';
import { AuthService } from '../../services/auth.service';
import { EmpresaRegistro } from '../../models/empresa.model';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatStepperModule
  ],
  templateUrl: './registro.component.html',
  styleUrl: './registro.component.scss'
})
export class RegistroComponent {
  // Datos del formulario
  empresa = {
    nombre: '',
    ruc: '',
    email: '',
    telefono: '',
    direccion: '',
    rubro: ''
  };

  usuario = {
    nombreUsuario: '',
    emailUsuario: '',
    password: '',
    confirmarPassword: ''
  };

  loading = signal(false);
  error = signal<string | null>(null);
  showPassword = signal(false);

  rubros = [
    'Comercio Minorista',
    'Restaurante/Cafetería',
    'Ferretería',
    'Farmacia',
    'Librería/Papelería',
    'Tecnología',
    'Ropa y Accesorios',
    'Servicios',
    'Otro'
  ];

  constructor(
    private empresaService: EmpresaService,
    private authService: AuthService,
    private router: Router
  ) {}

  onSubmit(): void {
    this.error.set(null);

    // Validaciones
    if (!this.empresa.nombre || !this.empresa.email) {
      this.error.set('Por favor completa los datos de la empresa');
      return;
    }

    if (!this.usuario.nombreUsuario || !this.usuario.emailUsuario || !this.usuario.password) {
      this.error.set('Por favor completa los datos del usuario administrador');
      return;
    }

    if (this.usuario.password !== this.usuario.confirmarPassword) {
      this.error.set('Las contraseñas no coinciden');
      return;
    }

    if (this.usuario.password.length < 6) {
      this.error.set('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    this.loading.set(true);

    const datosRegistro: EmpresaRegistro = {
      nombre: this.empresa.nombre,
      ruc: this.empresa.ruc,
      email: this.empresa.email,
      telefono: this.empresa.telefono,
      direccion: this.empresa.direccion,
      rubro: this.empresa.rubro,
      nombreUsuario: this.usuario.nombreUsuario,
      emailUsuario: this.usuario.emailUsuario,
      password: this.usuario.password
    };

    this.empresaService.registrarEmpresa(datosRegistro).subscribe({
      next: (response) => {
        localStorage.setItem('token', response.token);
        this.empresaService.setEmpresaActual(response.empresa);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message || 'Error al registrar la empresa');
      }
    });
  }
}
