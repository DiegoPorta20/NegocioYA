import { Injectable, signal } from '@angular/core';
import { Cliente, TipoDocumento } from '../models/cliente.model';

@Injectable({
  providedIn: 'root'
})
export class ClientesService {
  private clientes = signal<Cliente[]>(this.generarClientesMock());

  getClientes() {
    return this.clientes();
  }

  getClientePorId(id: string): Cliente | undefined {
    return this.clientes().find(c => c.id === id);
  }

  agregarCliente(cliente: Cliente): void {
    this.clientes.update(clientes => [...clientes, cliente]);
  }

  actualizarCliente(id: string, clienteActualizado: Partial<Cliente>): void {
    this.clientes.update(clientes =>
      clientes.map(c => c.id === id ? { ...c, ...clienteActualizado } : c)
    );
  }

  eliminarCliente(id: string): void {
    this.clientes.update(clientes => clientes.filter(c => c.id !== id));
  }

  buscarClientes(termino: string): Cliente[] {
    const terminoLower = termino.toLowerCase();
    return this.clientes().filter(c =>
      c.nombre.toLowerCase().includes(terminoLower) ||
      c.apellido.toLowerCase().includes(terminoLower) ||
      c.telefono.includes(termino) ||
      c.documento?.includes(termino)
    );
  }

  private generarClientesMock(): Cliente[] {
    return [
      {
        id: '1',
        empresaId: '1',
        nombre: 'Juan',
        apellido: 'Pérez García',
        email: 'juan.perez@email.com',
        telefono: '987654321',
        direccion: 'Av. Principal 123, Lima',
        documento: '12345678',
        tipoDocumento: TipoDocumento.DNI,
        fechaRegistro: new Date('2024-01-10'),
        activo: true
      },
      {
        id: '2',
        empresaId: '1',
        nombre: 'María',
        apellido: 'González López',
        email: 'maria.gonzalez@email.com',
        telefono: '912345678',
        direccion: 'Jr. Los Olivos 456, Lima',
        documento: '87654321',
        tipoDocumento: TipoDocumento.DNI,
        fechaRegistro: new Date('2024-01-15'),
        activo: true
      },
      {
        id: '3',
        empresaId: '1',
        nombre: 'Carlos',
        apellido: 'Rodríguez Silva',
        telefono: '998877665',
        direccion: 'Calle Las Flores 789, Lima',
        documento: '45678912',
        tipoDocumento: TipoDocumento.DNI,
        fechaRegistro: new Date('2024-01-20'),
        activo: true
      },
      {
        id: '4',
        empresaId: '1',
        nombre: 'Ana',
        apellido: 'Martínez Rojas',
        email: 'ana.martinez@email.com',
        telefono: '965432187',
        documento: '20123456789',
        tipoDocumento: TipoDocumento.RUC,
        fechaRegistro: new Date('2024-01-25'),
        activo: true
      }
    ];
  }
}
