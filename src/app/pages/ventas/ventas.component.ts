import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductosService } from '../../services/productos.service';
import { VentasService } from '../../services/ventas.service';
import { ClientesService } from '../../services/clientes.service';
import { Producto } from '../../models/producto.model';
import { ItemVenta, Venta, MetodoPago, EstadoVenta } from '../../models/venta.model';
import { Cliente } from '../../models/cliente.model';

@Component({
  selector: 'app-ventas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ventas.component.html',
  styleUrls: ['./ventas.component.scss']
})
export class VentasComponent implements OnInit {
  terminoBusqueda = '';
  items = signal<ItemVenta[]>([]);
  descuento = 0;
  metodoPagoSeleccionado: MetodoPago = MetodoPago.EFECTIVO;
  clienteSeleccionado: Cliente | null = null;
  mostrarConfirmacion = false;
  ultimaVenta: Venta | null = null;

  productosFiltrados = signal<Producto[]>([]);
  clientes: Cliente[] = [];

  metodosPago = [
    { value: MetodoPago.EFECTIVO, label: 'Efectivo', icon: 'payments' },
    { value: MetodoPago.TARJETA, label: 'Tarjeta', icon: 'credit_card' },
    { value: MetodoPago.TRANSFERENCIA, label: 'Transferencia', icon: 'account_balance' },
    { value: MetodoPago.CREDITO, label: 'Crédito', icon: 'event_note' }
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
    private clientesService: ClientesService
  ) {}

  ngOnInit() {
    this.productosFiltrados.set(this.productosService.getProductos());
    this.clientes = this.clientesService.getClientes();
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
        precioUnitario: producto.precio,
        subtotal: producto.precio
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
    this.items.set([]);
    this.descuento = 0;
    this.metodoPagoSeleccionado = MetodoPago.EFECTIVO;
    this.clienteSeleccionado = null;
  }

  calcularTotal() {
    // El total se calcula automáticamente con computed()
  }

  procesarVenta() {
    const fecha = new Date();
    const numeroVenta = `V-${fecha.getFullYear()}-${String(this.ventasService.getVentas().length + 1).padStart(3, '0')}`;

    const venta: Venta = {
      id: `V${Date.now()}`,
      empresaId: '1',
      numero: numeroVenta,
      fecha,
      items: this.items(),
      subtotal: this.subtotal(),
      descuento: this.descuento,
      total: this.total(),
      metodoPago: this.metodoPagoSeleccionado,
      cliente: this.clienteSeleccionado || undefined,
      vendedor: 'Usuario',
      estado: EstadoVenta.COMPLETADA
    };

    this.ventasService.registrarVenta(venta);
    this.ultimaVenta = venta;
    this.mostrarConfirmacion = true;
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
