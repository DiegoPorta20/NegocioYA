import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ProductosService } from '../../services/productos.service';
import { AuthService } from '../../services/auth.service';
import { Producto } from '../../models/producto.model';
import { MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { TooltipModule } from 'primeng/tooltip';
import { MessageModule } from 'primeng/message';
import { DividerModule } from 'primeng/divider';
import { BadgeModule } from 'primeng/badge';
import { InputTextModule } from 'primeng/inputtext';
import { StockDialogComponent } from '../../components/stock-dialog/stock-dialog.component';

@Component({
  selector: 'app-inventario',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    TagModule,
    CardModule,
    ToastModule,
    ToolbarModule,
    TooltipModule,
    MessageModule,
    DividerModule,
    BadgeModule,
    InputTextModule
  ],
  providers: [MessageService],
  templateUrl: './inventario.component.html',
  styleUrls: ['./inventario.component.scss']
})
export class InventarioComponent {
  private allProductos = signal<Producto[]>([]);
  searchValue = signal<string>('');
  alertasStockBajo = signal<Producto[]>([]);

  // Computed para productos filtrados
  productos = computed(() => {
    const search = this.searchValue().toLowerCase();
    if (!search) return this.allProductos();

    return this.allProductos().filter(p =>
      p.name.toLowerCase().includes(search) ||
      (p.sku?.toLowerCase() || '').includes(search) ||
      (p.category?.toLowerCase() || '').includes(search)
    );
  });

  loading = signal<boolean>(false);

  constructor(
    private productosService: ProductosService,
    private authService: AuthService,
    private messageService: MessageService,
    private dialog: MatDialog
  ) {}

  async ngOnInit() {
    await this.cargarInventario();
  }

  async cargarInventario() {
    this.loading.set(true);
    const user = this.authService.getCurrentUser();
    if (user?.companyId) {
      try {
        await this.productosService.cargarProductos(user.companyId);
        this.allProductos.set(this.productosService.getProductos());
        this.alertasStockBajo.set(this.productosService.getProductosStockBajo());
      } catch (error) {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo cargar el inventario'
        });
      } finally {
        this.loading.set(false);
      }
    }
  }

  abrirAjusteStock(producto: Producto) {
    const dialogRef = this.dialog.open(StockDialogComponent, {
      width: '500px',
      maxHeight: '90vh',
      data: {
        producto: producto
      },
      disableClose: false
    });

    dialogRef.afterClosed().subscribe(async result => {
      if (result) {
        await this.confirmarAjuste(producto, result);
      }
    });
  }

  async confirmarAjuste(producto: Producto, result: any) {
    try {
      // Solo enviar el stock, el backend maneja updatedAt
      await this.productosService.actualizarProducto(producto.id, {
        stock: result.nuevoStock
      });

      await this.cargarInventario();

      const mensaje = result.tipo === 'entrada'
        ? `Se agregaron ${result.cantidad} unidades de ${producto.name}`
        : `Se retiraron ${result.cantidad} unidades de ${producto.name}`;

      this.messageService.add({
        severity: 'success',
        summary: '¡Stock Actualizado!',
        detail: mensaje,
        life: 3000
      });
    } catch (error) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error al Actualizar Stock',
        detail: 'No se pudo actualizar el inventario. Inténtalo nuevamente',
        life: 4000
      });
      console.error(error);
    }
  }

  getSeverity(producto: Producto): any {
    if (producto.stock === 0) return 'danger';
    if (producto.stock < producto.minStock / 2) return 'danger';
    if (producto.stock <= producto.minStock) return 'warn';
    return 'success';
  }

  getStockLabel(producto: Producto): string {
    if (producto.stock === 0) return 'SIN STOCK';
    if (producto.stock < producto.minStock / 2) return 'CRÍTICO';
    if (producto.stock <= producto.minStock) return 'BAJO';
    return 'NORMAL';
  }

  clear(table: any) {
    table.clear();
    this.searchValue.set('');
  }
}
