import { Component, Inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { CheckboxModule } from 'primeng/checkbox';
import { Producto, CategoriaProducto } from '../../models/producto.model';

export interface ProductoDialogData {
  producto?: Producto;
  mode: 'create' | 'edit';
}

@Component({
  selector: 'app-producto-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    ButtonModule,
    InputTextModule,
    InputNumberModule,
    CheckboxModule
  ],
  templateUrl: './producto-dialog.component.html',
  styleUrls: ['./producto-dialog.component.scss']
})
export class ProductoDialogComponent {
  categorias = Object.values(CategoriaProducto);

  formData = {
    name: '',
    description: '',
    sku: '',
    barcode: '',
    salePrice: 0,
    purchasePrice: 0,
    stock: 0,
    minStock: 10,
    category: '',
    unit: 'unidad',
    imageUrl: '',
    isActive: true
  };

  constructor(
    public dialogRef: MatDialogRef<ProductoDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ProductoDialogData
  ) {
    if (data.producto) {
      this.formData = {
        name: data.producto.name,
        description: data.producto.description || '',
        sku: data.producto.sku || '',
        barcode: data.producto.barcode || '',
        salePrice: data.producto.salePrice,
        purchasePrice: data.producto.purchasePrice,
        stock: data.producto.stock,
        minStock: data.producto.minStock,
        category: data.producto.category || '',
        unit: data.producto.unit || 'unidad',
        imageUrl: data.producto.imageUrl || '',
        isActive: data.producto.isActive
      };
    }
  }

  isValid(): boolean {
    return !!(
      this.formData.name &&
      this.formData.salePrice > 0 &&
      this.formData.purchasePrice > 0 &&
      this.formData.stock >= 0
    );
  }

  calcularMargen(): string {
    if (this.formData.salePrice <= 0 || this.formData.purchasePrice <= 0) {
      return '0.00';
    }
    const margen = ((this.formData.salePrice - this.formData.purchasePrice) / this.formData.purchasePrice) * 100;
    return margen.toFixed(2);
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    if (this.isValid()) {
      this.dialogRef.close(this.formData);
    }
  }
}
