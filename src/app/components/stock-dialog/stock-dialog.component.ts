import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { RadioButtonModule } from 'primeng/radiobutton';
import { InputNumberModule } from 'primeng/inputnumber';
import { Producto } from '../../models/producto.model';

export interface StockDialogData {
  producto: Producto;
}

export interface StockAdjustment {
  cantidad: number;
  tipo: 'entrada' | 'salida';
  motivo: string;
}

@Component({
  selector: 'app-stock-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    ButtonModule,
    InputTextModule,
    RadioButtonModule,
    InputNumberModule
  ],
  templateUrl: './stock-dialog.component.html',
  styleUrls: ['./stock-dialog.component.scss']
})
export class StockDialogComponent {
  adjustment: StockAdjustment = {
    cantidad: 0,
    tipo: 'entrada',
    motivo: ''
  };

  constructor(
    public dialogRef: MatDialogRef<StockDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: StockDialogData
  ) {}

  calcularNuevoStock(): number {
    const stockActual = this.data.producto.stock;
    const cantidad = this.adjustment.cantidad || 0;

    if (this.adjustment.tipo === 'entrada') {
      return stockActual + cantidad;
    } else {
      return Math.max(0, stockActual - cantidad);
    }
  }

  isValid(): boolean {
    const cantidad = this.adjustment.cantidad || 0;
    const esValido = cantidad > 0 && this.adjustment.motivo.trim() !== '';

    if (this.adjustment.tipo === 'salida') {
      return esValido && cantidad <= this.data.producto.stock;
    }

    return esValido;
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    if (this.isValid()) {
      this.dialogRef.close({
        nuevoStock: this.calcularNuevoStock(),
        ...this.adjustment
      });
    }
  }
}
