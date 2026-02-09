import { Injectable, signal } from '@angular/core';
import { Producto, CategoriaProducto, CreateProductDto } from '../models/producto.model';
import { ApiService } from './api.service';
import { firstValueFrom } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ProductosService {
  private productos = signal<Producto[]>([]);

  constructor(private apiService: ApiService) {}

  /**
   * Carga productos desde el backend
   * Endpoint: GET /products?companyId=xxx&search=xxx&category=xxx&lowStock=xxx
   */
  async cargarProductos(
    companyId: string,
    search?: string,
    category?: string,
    lowStock?: boolean
  ): Promise<void> {
    try {
      const params = new URLSearchParams({ companyId });
      if (search) params.append('search', search);
      if (category) params.append('category', category);
      if (lowStock !== undefined) params.append('lowStock', String(lowStock));

      const response = await firstValueFrom(
        this.apiService.get<any>(`products?${params.toString()}`)
      );
      // Manejar respuesta con o sin wrapper
      let productos = Array.isArray(response) ? response : (response.data || response);

      // Convertir strings de precios a números
      if (Array.isArray(productos)) {
        productos = productos.map(p => ({
          ...p,
          purchasePrice: typeof p.purchasePrice === 'string' ? parseFloat(p.purchasePrice) : p.purchasePrice,
          salePrice: typeof p.salePrice === 'string' ? parseFloat(p.salePrice) : p.salePrice
        }));
      }

      this.productos.set(Array.isArray(productos) ? productos : []);
    } catch (error) {
      console.error('Error cargando productos del backend:', error);
      this.productos.set([]);
      throw error;
    }
  }

  getProductos() {
    return this.productos();
  }

  getProductoPorId(id: string): Producto | undefined {
    return this.productos().find(p => p.id === id);
  }

  getProductosStockBajo(): Producto[] {
    return this.productos().filter(p => p.stock <= p.minStock && p.isActive);
  }

  /**
   * Obtiene productos con stock bajo desde el backend
   * Endpoint: GET /products/low-stock?companyId=xxx
   */
  getProductosStockBajoFromBackend(companyId: string) {
    return this.apiService.get<any>(`products/low-stock?companyId=${companyId}`).pipe(
      map(response => {
        let productos = Array.isArray(response) ? response : (response.data || response);

        // Convertir strings de precios a números
        if (Array.isArray(productos)) {
          productos = productos.map((p: any) => ({
            ...p,
            purchasePrice: typeof p.purchasePrice === 'string' ? parseFloat(p.purchasePrice) : p.purchasePrice,
            salePrice: typeof p.salePrice === 'string' ? parseFloat(p.salePrice) : p.salePrice
          }));
        }

        return Array.isArray(productos) ? productos : [];
      })
    );
  }

  /**
   * Agrega un nuevo producto
   * Endpoint: POST /products (companyId se obtiene del usuario autenticado en el backend)
   */
  async agregarProducto(formData: CreateProductDto, companyId: string): Promise<void> {
    try {
      const dto: CreateProductDto = {
        name: formData.name,
        description: formData.description,
        sku: formData.sku,
        barcode: formData.barcode,
        purchasePrice: formData.purchasePrice,
        salePrice: formData.salePrice,
        stock: formData.stock,
        minStock: formData.minStock,
        category: formData.category,
        unit: formData.unit,
        imageUrl: formData.imageUrl,
        isActive: formData.isActive !== undefined ? formData.isActive : true
      };
      const nuevoProducto = await firstValueFrom(
        this.apiService.post<Producto>('products', dto)
      );
      this.productos.update(productos => [...productos, nuevoProducto]);
    } catch (error) {
      console.error('Error creando producto:', error);
      throw error;
    }
  }

  async actualizarProducto(id: string, formData: Partial<CreateProductDto>): Promise<void> {
    try {
      // Solo enviar campos editables, filtrar campos de auditoría
      const dto: Partial<CreateProductDto> = {};

      if (formData.name !== undefined) dto.name = formData.name;
      if (formData.description !== undefined) dto.description = formData.description;
      if (formData.sku !== undefined) dto.sku = formData.sku;
      if (formData.barcode !== undefined) dto.barcode = formData.barcode;
      if (formData.purchasePrice !== undefined) dto.purchasePrice = formData.purchasePrice;
      if (formData.salePrice !== undefined) dto.salePrice = formData.salePrice;
      if (formData.stock !== undefined) dto.stock = formData.stock;
      if (formData.minStock !== undefined) dto.minStock = formData.minStock;
      if (formData.category !== undefined) dto.category = formData.category;
      if (formData.unit !== undefined) dto.unit = formData.unit;
      if (formData.imageUrl !== undefined) dto.imageUrl = formData.imageUrl;
      if (formData.isActive !== undefined) dto.isActive = formData.isActive;

      const updated = await firstValueFrom(
        this.apiService.put<Producto>(`products/${id}`, dto)
      );
      this.productos.update(productos =>
        productos.map(p => p.id === id ? updated : p)
      );
    } catch (error) {
      console.error('Error actualizando producto:', error);
      throw error;
    }
  }

  async eliminarProducto(id: string): Promise<void> {
    try {
      await firstValueFrom(this.apiService.delete(`products/${id}`));
      this.productos.update(productos => productos.filter(p => p.id !== id));
    } catch (error) {
      console.error('Error eliminando producto:', error);
      throw error;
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
      p.name.toLowerCase().includes(terminoLower) ||
      (p.sku && p.sku.toLowerCase().includes(terminoLower)) ||
      (p.description && p.description.toLowerCase().includes(terminoLower))
    );
  }
}
