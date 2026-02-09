import { Component, OnInit, signal, computed } from '@angular/core';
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
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { DividerModule } from 'primeng/divider';
import { ProductosService } from '../../services/productos.service';
import { VentasService } from '../../services/ventas.service';
import { ClientesService } from '../../services/clientes.service';
import { AuthService } from '../../services/auth.service';
import { EmpresaService } from '../../services/empresa.service';
import { Producto } from '../../models/producto.model';
import { ItemVenta, Venta, PaymentMethod, SaleStatus, CreateSaleDto } from '../../models/venta.model';
import { Cliente } from '../../models/cliente.model';

@Component({
  selector: 'app-ventas',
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
    InputNumberModule,
    InputTextModule,
    DividerModule
  ],
  templateUrl: './ventas.component.html',
  styleUrls: ['./ventas.component.scss']
})
export class VentasComponent implements OnInit {
  terminoBusqueda = '';
  items = signal<ItemVenta[]>([]);
  descuento = 0;
  metodoPagoSeleccionado: PaymentMethod = PaymentMethod.CASH;
  clienteSeleccionado: Cliente | null = null;
  clienteBusqueda = '';
  mostrarConfirmacion = false;
  ultimaVenta: Venta | null = null;
  procesando = signal(false);

  productosFiltrados = signal<Producto[]>([]);
  clientes: Cliente[] = [];
  clientesFiltrados: Cliente[] = [];

  metodosPago = [
    { value: PaymentMethod.CASH, label: 'Efectivo', icon: 'pi pi-money-bill' },
    { value: PaymentMethod.CARD, label: 'Tarjeta', icon: 'pi pi-credit-card' },
    { value: PaymentMethod.TRANSFER, label: 'Transferencia', icon: 'pi pi-building' },
    { value: PaymentMethod.CREDIT, label: 'Crédito', icon: 'pi pi-calendar' }
  ];

  subtotal = computed(() =>
    this.items().reduce((sum, item) => sum + item.subtotal, 0)
  );

  total = computed(() =>
    Math.max(0, this.subtotal() - this.descuento)
  );

  constructor(
    private productosService: ProductosService,
    private ventasService: VentasService,
    private clientesService: ClientesService,
    private authService: AuthService,
    private empresaService: EmpresaService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService
  ) {}

  async ngOnInit() {
    const user = this.authService.getCurrentUser();
    if (user?.companyId) {
      await this.productosService.cargarProductos(user.companyId);
      await this.clientesService.cargarClientes(user.companyId);
      this.productosFiltrados.set(this.productosService.getProductos());
      this.clientes = this.clientesService.getClientes();
    }
  }

  buscarProductos() {
    if (this.terminoBusqueda.trim() === '') {
      this.productosFiltrados.set(this.productosService.getProductos());
    } else {
      this.productosFiltrados.set(
        this.productosService.buscarProductos(this.terminoBusqueda)
      );
    }
  }

  agregarAlCarrito(producto: Producto) {
    const itemExistente = this.items().find(i => i.producto.id === producto.id);

    if (itemExistente) {
      if (itemExistente.cantidad < producto.stock) {
        this.items.update(items =>
          items.map(i =>
            i.producto.id === producto.id
              ? { ...i, cantidad: i.cantidad + 1, subtotal: (i.cantidad + 1) * i.precioUnitario }
              : i
          )
        );
      }
    } else {
      const nuevoItem: ItemVenta = {
        producto,
        cantidad: 1,
        precioUnitario: producto.salePrice,
        subtotal: producto.salePrice
      };
      this.items.update(items => [...items, nuevoItem]);
    }
  }

  aumentarCantidad(index: number) {
    const item = this.items()[index];
    if (item.cantidad < item.producto.stock) {
      this.items.update(items =>
        items.map((i, idx) =>
          idx === index
            ? { ...i, cantidad: i.cantidad + 1, subtotal: (i.cantidad + 1) * i.precioUnitario }
            : i
        )
      );
    }
  }

  disminuirCantidad(index: number) {
    this.items.update(items =>
      items.map((i, idx) =>
        idx === index && i.cantidad > 1
          ? { ...i, cantidad: i.cantidad - 1, subtotal: (i.cantidad - 1) * i.precioUnitario }
          : i
      )
    );
  }

  actualizarSubtotal(index: number) {
    this.items.update(items =>
      items.map((i, idx) =>
        idx === index
          ? { ...i, subtotal: i.cantidad * i.precioUnitario }
          : i
      )
    );
  }

  eliminarItem(index: number) {
    this.items.update(items => items.filter((_, idx) => idx !== index));
  }

  limpiarCarrito() {
    if (this.items().length > 0) {
      this.confirmationService.confirm({
        message: '¿Estás seguro de limpiar el carrito?',
        header: 'Confirmar acción',
        icon: 'pi pi-exclamation-triangle',
        acceptLabel: 'Sí, limpiar',
        rejectLabel: 'Cancelar',
        accept: () => {
          this.items.set([]);
          this.descuento = 0;
          this.metodoPagoSeleccionado = PaymentMethod.CASH;
          this.clienteSeleccionado = null;
          this.messageService.add({
            severity: 'info',
            summary: 'Carrito limpio',
            detail: 'Se eliminaron todos los productos'
          });
        }
      });
    }
  }

  buscarClientes(event: any) {
    const query = event.query.toLowerCase();
    this.clientesFiltrados = this.clientes.filter(c =>
      c.fullName.toLowerCase().includes(query) ||
      c.documentNumber?.toLowerCase().includes(query)
    );
  }

  buscarClientesInput() {
    const query = this.clienteBusqueda.toLowerCase();
    if (!query) {
      this.clientesFiltrados = this.clientes;
      this.clienteSeleccionado = null;
      return;
    }

    this.clientesFiltrados = this.clientes.filter(c =>
      c.fullName.toLowerCase().includes(query) ||
      c.documentNumber?.toLowerCase().includes(query)
    );

    // Auto-seleccionar si hay coincidencia exacta
    const match = this.clientes.find(c => c.fullName === this.clienteBusqueda);
    if (match) {
      this.clienteSeleccionado = match;
    }
  }

  async procesarVenta() {
    // Validaciones
    if (this.items().length === 0) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Advertencia',
        detail: 'Agrega al menos un producto al carrito'
      });
      return;
    }

    if (this.total() <= 0) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Advertencia',
        detail: 'El total de la venta debe ser mayor a 0'
      });
      return;
    }

    const user = this.authService.getCurrentUser();
    if (!user?.companyId) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'No se pudo obtener la información del usuario'
      });
      return;
    }

    this.procesando.set(true);

    try {
      const fecha = new Date();
      const numeroVenta = `V-${fecha.getFullYear()}-${String(this.ventasService.getVentas().length + 1).padStart(3, '0')}`;

      // Preparar DTO para el backend
      const createSaleDto: CreateSaleDto = {
        details: this.items().map(item => ({
          productId: item.producto.id,
          quantity: item.cantidad,
          unitPrice: item.precioUnitario
        })),
        paymentMethod: this.metodoPagoSeleccionado,
        discount: this.descuento,
        tax: 0
      };

      const ventaCreada = await this.ventasService.registrarVenta(createSaleDto);
      this.ultimaVenta = ventaCreada;
      this.mostrarConfirmacion = true;
      this.messageService.add({
        severity: 'success',
        summary: 'Éxito',
        detail: `Venta ${numeroVenta} registrada exitosamente`
      });
    } catch (error) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Error al procesar la venta'
      });
      console.error(error);
    } finally {
      this.procesando.set(false);
    }
  }

  cerrarConfirmacion() {
    this.mostrarConfirmacion = false;
    this.limpiarCarrito();
  }

  nuevaVenta() {
    this.mostrarConfirmacion = false;
    this.limpiarCarrito();
  }
}
