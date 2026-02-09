import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CheckboxModule } from 'primeng/checkbox';
import { Cliente } from '../../models/cliente.model';

export interface ClienteDialogData {
  cliente?: Cliente;
  mode: 'create' | 'edit';
}

@Component({
  selector: 'app-cliente-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    ButtonModule,
    InputTextModule,
    CheckboxModule
  ],
  templateUrl: './cliente-dialog.component.html',
  styleUrls: ['./cliente-dialog.component.scss']
})
export class ClienteDialogComponent {
  formData = {
    fullName: '',
    documentNumber: '',
    phone: '',
    address: '',
    isActive: true
  };

  constructor(
    public dialogRef: MatDialogRef<ClienteDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ClienteDialogData
  ) {
    if (data.cliente) {
      this.formData = {
        fullName: data.cliente.fullName,
        documentNumber: data.cliente.documentNumber || '',
        phone: data.cliente.phone || '',
        address: data.cliente.address || '',
        isActive: data.cliente.isActive
      };
    }
  }

  isValid(): boolean {
    return !!(
      this.formData.fullName &&
      this.formData.phone &&
      this.formData.documentNumber
    );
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
