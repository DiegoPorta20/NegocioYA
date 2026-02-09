import { Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Cliente, CreateClientDto } from '../models/cliente.model';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class ClientesService {
  private clientes = signal<Cliente[]>([]);

  constructor(private apiService: ApiService) {}

  /**
   * Carga clientes desde el backend
   * Endpoint: GET /clients?companyId=xxx&search=xxx
   */
  async cargarClientes(companyId: string, search?: string): Promise<void> {
    try {
      const params = new URLSearchParams({ companyId });
      if (search) {
        params.append('search', search);
      }
      const response = await firstValueFrom(
        this.apiService.get<any>(`clients?${params.toString()}`)
      );
      // Manejar respuesta con o sin wrapper
      const clientes = Array.isArray(response) ? response : (response.data || response);
      this.clientes.set(Array.isArray(clientes) ? clientes : []);
    } catch (error) {
      console.error('Error cargando clientes del backend:', error);
      this.clientes.set([]);
      throw error;
    }
  }

  getClientes() {
    return this.clientes();
  }

  getClientePorId(id: string): Cliente | undefined {
    return this.clientes().find(c => c.id === id);
  }

  /**
   * Agrega un nuevo cliente
   * Endpoint: POST /clients (companyId se obtiene del usuario autenticado en el backend)
   */
  async agregarCliente(formData: CreateClientDto, companyId: string): Promise<void> {
    try {
      const dto: CreateClientDto = {
        fullName: formData.fullName,
        documentNumber: formData.documentNumber,
        phone: formData.phone,
        address: formData.address,
        isActive: formData.isActive !== undefined ? formData.isActive : true
      };
      const nuevoCliente = await firstValueFrom(
        this.apiService.post<Cliente>('clients', dto)
      );
      this.clientes.update(clientes => [...clientes, nuevoCliente]);
    } catch (error) {
      console.error('Error agregando cliente:', error);
      throw error;
    }
  }

  async actualizarCliente(id: string, formData: CreateClientDto): Promise<void> {
    try {
      // Solo enviar campos editables, sin campos de auditoría
      const dto: CreateClientDto = {
        fullName: formData.fullName,
        documentNumber: formData.documentNumber,
        phone: formData.phone,
        address: formData.address,
        isActive: formData.isActive
      };
      const clienteUpdate = await firstValueFrom(
        this.apiService.patch<Cliente>(`clients/${id}`, dto)
      );
      this.clientes.update((clientes: Cliente[]) =>
        clientes.map(c => c.id === id ? clienteUpdate : c)
      );
    } catch (error) {
      console.error('Error actualizando cliente:', error);
      throw error;
    }
  }

  async eliminarCliente(id: string): Promise<void> {
    try {
      await firstValueFrom(this.apiService.delete(`clients/${id}`));
      this.clientes.update(clientes => clientes.filter(c => c.id !== id));
    } catch (error) {
      console.error('Error eliminando cliente:', error);
      throw error;
    }
  }

  /**
   * Busca clientes localmente en el signal
   */
  buscarClientes(termino: string): Cliente[] {
    const terminoLower = termino.toLowerCase();
    return this.clientes().filter(c =>
      c.fullName.toLowerCase().includes(terminoLower) ||
      (c.phone && c.phone.includes(termino)) ||
      (c.documentNumber && c.documentNumber.includes(termino))
    );
  }

  /**
   * Busca clientes desde el backend
   * Endpoint: GET /clients?companyId=xxx&search=xxx
   */
  buscarClientesFromBackend(companyId: string, search: string) {
    const params = new URLSearchParams({ companyId, search });
    return this.apiService.get<Cliente[]>(`clients?${params.toString()}`);
  }
}
