import { Injectable, signal } from '@angular/core';
import { Producto, CategoriaProducto } from '../models/producto.model';
import { ApiService } from './api.service';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProductosService {
  private productos = signal<Producto[]>([]);
  private useBackend = false; // Cambiar a true cuando el backend esté listo

  constructor(private apiService: ApiService) {
    this.cargarProductos();
  }

  async cargarProductos(): Promise<void> {
    if (this.useBackend) {
      try {
        const productos = await firstValueFrom(this.apiService.get<Producto[]>('products'));
        this.productos.set(productos);
      } catch (error) {
        console.error('Error cargando productos del backend, usando mock:', error);
        this.productos.set(this.generarProductosMock());
      }
    } else {
      this.productos.set(this.generarProductosMock());
    }
  }

  getProductos() {
    return this.productos();
  }

  getProductoPorId(id: string): Producto | undefined {
    return this.productos().find(p => p.id === id);
  }

  getProductosStockBajo(): Producto[] {
    return this.productos().filter(p => p.stock <= p.stockMinimo && p.activo);
  }

  async agregarProducto(producto: Producto): Promise<void> {
    if (this.useBackend) {
      try {
        const nuevoProducto = await firstValueFrom(
          this.apiService.post<Producto>('products', producto)
        );
        this.productos.update(productos => [...productos, nuevoProducto]);
      } catch (error) {
        console.error('Error creando producto:', error);
        throw error;
      }
    } else {
      this.productos.update(productos => [...productos, producto]);
    }
  }

  async actualizarProducto(id: string, productoActualizado: Partial<Producto>): Promise<void> {
    if (this.useBackend) {
      try {
        const updated = await firstValueFrom(
          this.apiService.put<Producto>(`products/${id}`, productoActualizado)
        );
        this.productos.update(productos =>
          productos.map(p => p.id === id ? updated : p)
        );
      } catch (error) {
        console.error('Error actualizando producto:', error);
        throw error;
      }
    } else {
      this.productos.update(productos =>
        productos.map(p => p.id === id ? { ...p, ...productoActualizado, fechaActualizacion: new Date() } : p)
      );
    }
  }

  async eliminarProducto(id: string): Promise<void> {
    if (this.useBackend) {
      try {
        await firstValueFrom(this.apiService.delete(`products/${id}`));
        this.productos.update(productos => productos.filter(p => p.id !== id));
      } catch (error) {
        console.error('Error eliminando producto:', error);
        throw error;
      }
    } else {
      this.productos.update(productos => productos.filter(p => p.id !== id));
    }
  }

  actualizarStock(id: string, cantidad: number): void {
    this.productos.update(productos =>
      productos.map(p => p.id === id ? { ...p, stock: p.stock + cantidad } : p)
    );
  }

  buscarProductos(termino: string): Producto[] {
    const terminoLower = termino.toLowerCase();
    return this.productos().filter(p =>
      p.nombre.toLowerCase().includes(terminoLower) ||
      p.codigo.toLowerCase().includes(terminoLower) ||
      p.descripcion.toLowerCase().includes(terminoLower)
    );
  }

  private generarProductosMock(): Producto[] {
    return [
      {
        id: '1',
        empresaId: '1',
        nombre: 'Coca Cola 1.5L',
        descripcion: 'Gaseosa Coca Cola 1.5 litros',
        codigo: 'BEB001',
        precio: 5.50,
        precioCompra: 3.80,
        stock: 45,
        stockMinimo: 20,
        categoria: CategoriaProducto.BEBIDAS,
        activo: true,
        fechaCreacion: new Date('2024-01-15'),
        fechaActualizacion: new Date('2024-01-15')
      },
      {
        id: '2',
        empresaId: '1',
        nombre: 'Arroz Superior 1kg',
        descripcion: 'Arroz extra superior saco de 1kg',
        codigo: 'ALI001',
        precio: 4.20,
        precioCompra: 2.90,
        stock: 12,
        stockMinimo: 15,
        categoria: CategoriaProducto.ALIMENTOS,
        activo: true,
        fechaCreacion: new Date('2024-01-10'),
        fechaActualizacion: new Date('2024-01-10')
      },
      {
        id: '3',
        empresaId: '1',
        nombre: 'Detergente Ariel 900g',
        descripcion: 'Detergente en polvo Ariel 900 gramos',
        codigo: 'LIM001',
        precio: 12.90,
        precioCompra: 9.50,
        stock: 8,
        stockMinimo: 10,
        categoria: CategoriaProducto.LIMPIEZA,
        activo: true,
        fechaCreacion: new Date('2024-01-12'),
        fechaActualizacion: new Date('2024-01-12')
      },
      {
        id: '4',
        empresaId: '1',
        nombre: 'Pan Integral',
        descripcion: 'Pan de molde integral 500g',
        codigo: 'ALI002',
        precio: 6.50,
        precioCompra: 4.20,
        stock: 25,
        stockMinimo: 10,
        categoria: CategoriaProducto.ALIMENTOS,
        activo: true,
        fechaCreacion: new Date('2024-01-18'),
        fechaActualizacion: new Date('2024-01-18')
      },
      {
        id: '5',
        empresaId: '1',
        nombre: 'Shampoo Head & Shoulders',
        descripcion: 'Shampoo anticaspa 400ml',
        codigo: 'HIG001',
        precio: 18.90,
        precioCompra: 14.50,
        stock: 15,
        stockMinimo: 8,
        categoria: CategoriaProducto.HIGIENE,
        activo: true,
        fechaCreacion: new Date('2024-01-20'),
        fechaActualizacion: new Date('2024-01-20')
      },
      {
        id: '6',
        empresaId: '1',
        nombre: 'Aceite Vegetal 1L',
        descripcion: 'Aceite vegetal Primor 1 litro',
        codigo: 'ALI003',
        precio: 8.90,
        precioCompra: 6.40,
        stock: 30,
        stockMinimo: 15,
        categoria: CategoriaProducto.ALIMENTOS,
        activo: true,
        fechaCreacion: new Date('2024-01-22'),
        fechaActualizacion: new Date('2024-01-22')
      },
      {
        id: '7',
        empresaId: '1',
        nombre: 'Agua San Luis 2.5L',
        descripcion: 'Agua mineral sin gas 2.5 litros',
        codigo: 'BEB002',
        precio: 3.50,
        precioCompra: 2.20,
        stock: 5,
        stockMinimo: 20,
        categoria: CategoriaProducto.BEBIDAS,
        activo: true,
        fechaCreacion: new Date('2024-01-25'),
        fechaActualizacion: new Date('2024-01-25')
      },
      {
        id: '8',
        empresaId: '1',
        nombre: 'Leche Gloria Entera 1L',
        descripcion: 'Leche entera UHT Gloria 1 litro',
        codigo: 'ALI004',
        precio: 4.80,
        precioCompra: 3.50,
        stock: 35,
        stockMinimo: 20,
        categoria: CategoriaProducto.ALIMENTOS,
        activo: true,
        fechaCreacion: new Date('2024-01-28'),
        fechaActualizacion: new Date('2024-01-28')
      }
    ];
  }
}
