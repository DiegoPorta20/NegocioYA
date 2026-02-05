import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClientesService } from '../../services/clientes.service';
import { Cliente, TipoDocumento } from '../../models/cliente.model';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './clientes.component.html',
  styleUrls: ['./clientes.component.scss']
})
export class ClientesComponent implements OnInit {
  clientes = signal<Cliente[]>([]);
  clientesFiltrados = signal<Cliente[]>([]);
  terminoBusqueda = '';
  mostrarFormulario = false;
  clienteEditando: Cliente | null = null;

  tiposDocumento = Object.values(TipoDocumento);

  formulario = {
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    direccion: '',
    documento: '',
    tipoDocumento: '',
    notas: '',
    activo: true
  };

  constructor(private clientesService: ClientesService) {}

  ngOnInit() {
    this.cargarClientes();
  }

  cargarClientes() {
    this.clientes.set(this.clientesService.getClientes());
    this.filtrarClientes();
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
    this.clienteEditando = null;
    this.formulario = {
      nombre: '',
      apellido: '',
      email: '',
      telefono: '',
      direccion: '',
      documento: '',
      tipoDocumento: '',
      notas: '',
      activo: true
    };
    this.mostrarFormulario = true;
  }

  editarCliente(cliente: Cliente) {
    this.clienteEditando = cliente;
    this.formulario = {
      nombre: cliente.nombre,
      apellido: cliente.apellido,
      email: cliente.email || '',
      telefono: cliente.telefono,
      direccion: cliente.direccion || '',
      documento: cliente.documento || '',
      tipoDocumento: cliente.tipoDocumento || '',
      notas: cliente.notas || '',
      activo: cliente.activo
    };
    this.mostrarFormulario = true;
  }

  guardarCliente() {
    if (this.clienteEditando) {
      const clienteActualizado: Partial<Cliente> = {
        ...this.formulario,
        tipoDocumento: this.formulario.tipoDocumento as TipoDocumento
      };
      this.clientesService.actualizarCliente(this.clienteEditando.id, clienteActualizado);
    } else {
      const nuevoCliente: Cliente = {
        id: `C${Date.now()}`,
        empresaId: '1',
        ...this.formulario,
        fechaRegistro: new Date(),
        tipoDocumento: this.formulario.tipoDocumento as TipoDocumento
      };
      this.clientesService.agregarCliente(nuevoCliente);
    }
    this.cerrarFormulario();
    this.cargarClientes();
  }

  eliminarCliente(cliente: Cliente) {
    if (confirm(`¿Estás seguro de eliminar a "${cliente.nombre} ${cliente.apellido}"?`)) {
      this.clientesService.eliminarCliente(cliente.id);
      this.cargarClientes();
    }
  }

  cerrarFormulario() {
    this.mostrarFormulario = false;
    this.clienteEditando = null;
  }

  formatearFecha(fecha: Date): string {
    return new Date(fecha).toLocaleDateString('es-PE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
}
