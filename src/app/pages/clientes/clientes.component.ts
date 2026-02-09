import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { CardModule } from 'primeng/card';
import { ToolbarModule } from 'primeng/toolbar';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { InputTextModule } from 'primeng/inputtext';
import { MatDialog } from '@angular/material/dialog';
import { ClientesService } from '../../services/clientes.service';
import { AuthService } from '../../services/auth.service';
import { EmpresaService } from '../../services/empresa.service';
import { Cliente } from '../../models/cliente.model';
import { ClienteDialogComponent } from '../../components/cliente-dialog/cliente-dialog.component';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    ToastModule,
    ConfirmDialogModule,
    CardModule,
    ToolbarModule,
    TagModule,
    TooltipModule,
    InputTextModule
  ],
  templateUrl: './clientes.component.html',
  styleUrls: ['./clientes.component.scss']
})
export class ClientesComponent implements OnInit, OnDestroy {
  clientes = signal<Cliente[]>([]);
  clientesFiltrados = signal<Cliente[]>([]);
  terminoBusqueda = '';
  guardando = signal(false);

  constructor(
    private clientesService: ClientesService,
    private authService: AuthService,
    private empresaService: EmpresaService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.cargarClientes();
  }

  ngOnDestroy() {
    // Limpieza si es necesario
  }

  async cargarClientes() {
    const user = this.authService.getCurrentUser();
    if (user?.companyId) {
      await this.clientesService.cargarClientes(user.companyId);
      this.clientes.set(this.clientesService.getClientes());
      this.filtrarClientes();
    }
  }

  filtrarClientes() {
    if (this.terminoBusqueda.trim() === '') {
      this.clientesFiltrados.set(this.clientes());
    } else {
      this.clientesFiltrados.set(
        this.clientesService.buscarClientes(this.terminoBusqueda)
      );
    }
  }

  abrirFormulario() {
    const dialogRef = this.dialog.open(ClienteDialogComponent, {
      width: '700px',
      maxHeight: '90vh',
      data: {
        mode: 'create'
      },
      disableClose: false
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.guardarCliente(result);
      }
    });
  }

  editarCliente(cliente: Cliente) {
    const dialogRef = this.dialog.open(ClienteDialogComponent, {
      width: '700px',
      maxHeight: '90vh',
      data: {
        cliente: cliente,
        mode: 'edit'
      },
      disableClose: false
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.actualizarCliente(cliente.id, result);
      }
    });
  }

  async guardarCliente(formData: any) {
    this.guardando.set(true);

    try {
      const user = this.authService.getCurrentUser();
      if (!user?.companyId) {
        throw new Error('No se pudo obtener la información del usuario');
      }

      // Solo enviar los campos del formulario, el backend maneja id y fechas
      await this.clientesService.agregarCliente(formData, user.companyId);
      this.messageService.add({
        severity: 'success',
        summary: '¡Cliente Creado!',
        detail: `${formData.fullName} ha sido agregado exitosamente`,
        life: 3000
      });
      this.cargarClientes();
    } catch (error) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error al Crear Cliente',
        detail: 'No se pudo guardar el cliente. Por favor, inténtalo nuevamente',
        life: 4000
      });
      console.error(error);
    } finally {
      this.guardando.set(false);
    }
  }

  async actualizarCliente(id: string, formData: any) {
    this.guardando.set(true);

    try {
      // Solo enviar los campos del formulario, el backend maneja updatedAt
      await this.clientesService.actualizarCliente(id, formData);
      this.messageService.add({
        severity: 'success',
        summary: '¡Cliente Actualizado!',
        detail: 'Los cambios se guardaron correctamente',
        life: 3000
      });
      this.cargarClientes();
    } catch (error) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error al Actualizar',
        detail: 'No se pudieron guardar los cambios. Inténtalo de nuevo',
        life: 4000
      });
      console.error(error);
    } finally {
      this.guardando.set(false);
    }
  }

  eliminarCliente(cliente: Cliente) {
    this.confirmationService.confirm({
      message: `¿Estás seguro de eliminar a "${cliente.fullName}"? Esta acción no se puede deshacer.`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí, eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      accept: async () => {
        try {
          await this.clientesService.eliminarCliente(cliente.id);
          this.messageService.add({
            severity: 'success',
            summary: '¡Cliente Eliminado!',
            detail: 'El cliente ha sido eliminado correctamente',
            life: 3000
          });
          this.cargarClientes();
        } catch (error) {
          this.messageService.add({
            severity: 'error',
            summary: 'Error al Eliminar',
            detail: 'No se pudo eliminar el cliente. Inténtalo nuevamente',
            life: 4000
          });
          console.error(error);
        }
      }
    });
  }

  formatearFecha(fecha: Date): string {
    return new Date(fecha).toLocaleDateString('es-PE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  getInitials(name: string): string {
    if (!name) return '??';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }
}
