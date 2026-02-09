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
import { ProductosService } from '../../services/productos.service';
import { AuthService } from '../../services/auth.service';
import { EmpresaService } from '../../services/empresa.service';
import { Producto, CategoriaProducto } from '../../models/producto.model';
import { ProductoDialogComponent } from '../../components/producto-dialog/producto-dialog.component';
import { StockDialogComponent } from '../../components/stock-dialog/stock-dialog.component';

@Component({
  selector: 'app-productos',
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
  templateUrl: './productos.component.html',
  styleUrls: ['./productos.component.scss']
})
export class ProductosComponent implements OnInit, OnDestroy {
  productos = signal<Producto[]>([]);
  productosFiltrados = signal<Producto[]>([]);
  terminoBusqueda = '';
  categoriaFiltro = '';
  estadoFiltro = 'todos';
  guardando = signal(false);

  categorias = Object.values(CategoriaProducto).map(cat => ({ label: cat, value: cat }));
  estadoOptions = [
    { label: 'Todos', value: 'todos' },
    { label: 'Activos', value: 'activos' },
    { label: 'Inactivos', value: 'inactivos' }
  ];

  constructor(
    private productosService: ProductosService,
    private authService: AuthService,
    private empresaService: EmpresaService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.cargarProductos();
  }

  ngOnDestroy() {
    // Limpieza si es necesario
  }

  async cargarProductos() {
    const user = this.authService.getCurrentUser();
    if (user?.companyId) {
      await this.productosService.cargarProductos(user.companyId);
      this.productos.set(this.productosService.getProductos());
      this.filtrarProductos();
    }
  }

  filtrarProductos() {
    let resultado = this.productos();

    // Filtrar por búsqueda
    if (this.terminoBusqueda.trim()) {
      resultado = this.productosService.buscarProductos(this.terminoBusqueda);
    }

    // Filtrar por categoría
    if (this.categoriaFiltro) {
      resultado = resultado.filter(p => p.category === this.categoriaFiltro);
    }

    // Filtrar por estado
    if (this.estadoFiltro === 'activos') {
      resultado = resultado.filter(p => p.isActive);
    } else if (this.estadoFiltro === 'inactivos') {
      resultado = resultado.filter(p => !p.isActive);
    }

    this.productosFiltrados.set(resultado);
  }

  abrirFormulario() {
    const dialogRef = this.dialog.open(ProductoDialogComponent, {
      width: '650px',
      maxHeight: '90vh',
      data: {
        mode: 'create'
      },
      disableClose: false
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.guardarProducto(result);
      }
    });
  }

  editarProducto(producto: Producto) {
    const dialogRef = this.dialog.open(ProductoDialogComponent, {
      width: '650px',
      maxHeight: '90vh',
      data: {
        producto: producto,
        mode: 'edit'
      },
      disableClose: false
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.actualizarProducto(producto.id, result);
      }
    });
  }

  async guardarProducto(formData: any) {
    this.guardando.set(true);

    try {
      const user = this.authService.getCurrentUser();
      if (!user?.companyId) {
        throw new Error('No se pudo obtener la información del usuario');
      }

      // Solo enviar los campos del formulario, el backend maneja id y fechas
      await this.productosService.agregarProducto(formData, user.companyId);
      this.messageService.add({
        severity: 'success',
        summary: '¡Producto Creado!',
        detail: `${formData.name} ha sido agregado al catálogo`,
        life: 3000
      });
      this.cargarProductos();
    } catch (error) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error al Crear Producto',
        detail: 'No se pudo guardar el producto. Verifica los datos e inténtalo nuevamente',
        life: 4000
      });
      console.error(error);
    } finally {
      this.guardando.set(false);
    }
  }

  async actualizarProducto(id: string, formData: any) {
    this.guardando.set(true);

    try {
      // Solo enviar los campos del formulario, el backend maneja updatedAt
      await this.productosService.actualizarProducto(id, formData);
      this.messageService.add({
        severity: 'success',
        summary: '¡Producto Actualizado!',
        detail: 'Los cambios se guardaron correctamente',
        life: 3000
      });
      this.cargarProductos();
    } catch (error) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error al Actualizar',
        detail: 'No se pudieron guardar los cambios del producto',
        life: 4000
      });
      console.error(error);
    } finally {
      this.guardando.set(false);
    }
  }

  ajustarStock(producto: Producto) {
    const dialogRef = this.dialog.open(StockDialogComponent, {
      width: '500px',
      maxHeight: '90vh',
      data: {
        producto: producto
      },
      disableClose: false
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.actualizarStock(producto.id, result.nuevoStock, result);
      }
    });
  }

  async actualizarStock(id: string, nuevoStock: number, detalles: any) {
    this.guardando.set(true);

    try {
      // Solo enviar el stock, el backend maneja updatedAt
      await this.productosService.actualizarProducto(id, {
        stock: nuevoStock
      });

      const mensaje = detalles.tipo === 'entrada'
        ? `Se agregaron ${detalles.cantidad} unidades al inventario`
        : `Se retiraron ${detalles.cantidad} unidades del inventario`;

      this.messageService.add({
        severity: 'success',
        summary: '¡Stock Actualizado!',
        detail: mensaje,
        life: 3000
      });
      this.cargarProductos();
    } catch (error) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error al Ajustar Stock',
        detail: 'No se pudo actualizar el inventario. Inténtalo nuevamente',
        life: 4000
      });
      console.error(error);
    } finally {
      this.guardando.set(false);
    }
  }

  eliminarProducto(producto: Producto) {
    this.confirmationService.confirm({
      message: `¿Estás seguro de eliminar "${producto.name}"? Esta acción no se puede deshacer.`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí, eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      accept: async () => {
        try {
          await this.productosService.eliminarProducto(producto.id);
          this.messageService.add({
            severity: 'success',
            summary: '¡Producto Eliminado!',
            detail: `${producto.name} ha sido eliminado del catálogo`,
            life: 3000
          });
          this.cargarProductos();
        } catch (error) {
          this.messageService.add({
            severity: 'error',
            summary: 'Error al Eliminar',
            detail: 'No se pudo eliminar el producto. Inténtalo nuevamente',
            life: 4000
          });
          console.error(error);
        }
      }
    });
  }
}
