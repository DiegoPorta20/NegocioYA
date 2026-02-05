import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductosService } from '../../services/productos.service';
import { Producto, CategoriaProducto } from '../../models/producto.model';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './productos.component.html',
  styleUrls: ['./productos.component.scss']
})
export class ProductosComponent implements OnInit {
  productos = signal<Producto[]>([]);
  productosFiltrados = signal<Producto[]>([]);
  terminoBusqueda = '';
  categoriaFiltro = '';
  estadoFiltro = 'todos';
  mostrarFormulario = false;
  productoEditando: Producto | null = null;

  categorias = Object.values(CategoriaProducto);

  formulario = {
    codigo: '',
    nombre: '',
    descripcion: '',
    precio: 0,
    precioCompra: 0,
    stock: 0,
    stockMinimo: 5,
    categoria: '',
    activo: true
  };

  constructor(private productosService: ProductosService) {}

  ngOnInit() {
    this.cargarProductos();
  }

  cargarProductos() {
    this.productos.set(this.productosService.getProductos());
    this.filtrarProductos();
  }

  filtrarProductos() {
    let resultado = this.productos();

    // Filtrar por búsqueda
    if (this.terminoBusqueda.trim()) {
      resultado = this.productosService.buscarProductos(this.terminoBusqueda);
    }

    // Filtrar por categoría
    if (this.categoriaFiltro) {
      resultado = resultado.filter(p => p.categoria === this.categoriaFiltro);
    }

    // Filtrar por estado
    if (this.estadoFiltro === 'activos') {
      resultado = resultado.filter(p => p.activo);
    } else if (this.estadoFiltro === 'inactivos') {
      resultado = resultado.filter(p => !p.activo);
    }

    this.productosFiltrados.set(resultado);
  }

  abrirFormulario() {
    this.productoEditando = null;
    this.formulario = {
      codigo: '',
      nombre: '',
      descripcion: '',
      precio: 0,
      precioCompra: 0,
      stock: 0,
      stockMinimo: 5,
      categoria: '',
      activo: true
    };
    this.mostrarFormulario = true;
  }

  editarProducto(producto: Producto) {
    this.productoEditando = producto;
    this.formulario = {
      codigo: producto.codigo,
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      precio: producto.precio,
      precioCompra: producto.precioCompra,
      stock: producto.stock,
      stockMinimo: producto.stockMinimo,
      categoria: producto.categoria,
      activo: producto.activo
    };
    this.mostrarFormulario = true;
  }

  guardarProducto() {
    if (this.productoEditando) {
      this.productosService.actualizarProducto(this.productoEditando.id, this.formulario);
    } else {
      const nuevoProducto: Producto = {
        id: `P${Date.now()}`,
        empresaId: '1',
        ...this.formulario,
        fechaCreacion: new Date(),
        fechaActualizacion: new Date()
      };
      this.productosService.agregarProducto(nuevoProducto);
    }
    this.cerrarFormulario();
    this.cargarProductos();
  }

  eliminarProducto(producto: Producto) {
    if (confirm(`¿Estás seguro de eliminar "${producto.nombre}"?`)) {
      this.productosService.eliminarProducto(producto.id);
      this.cargarProductos();
    }
  }

  cerrarFormulario() {
    this.mostrarFormulario = false;
    this.productoEditando = null;
  }
}
