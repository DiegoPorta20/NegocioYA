import { NgModule } from '@angular/core';

// PrimeNG Modules
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { CardModule } from 'primeng/card';
import { ToolbarModule } from 'primeng/toolbar';
import { TagModule } from 'primeng/tag';
import { PaginatorModule } from 'primeng/paginator';
import { MenuModule } from 'primeng/menu';
import { MenubarModule } from 'primeng/menubar';
import { ChartModule } from 'primeng/chart';
import { PasswordModule } from 'primeng/password';
import { MessageModule } from 'primeng/message';
import { FileUploadModule } from 'primeng/fileupload';
import { ProgressSpinnerModule } from 'primeng/progressspinner';

const PRIMENG_MODULES = [
  TableModule,
  ButtonModule,
  DialogModule,
  ToastModule,
  ConfirmDialogModule,
  InputNumberModule,
  CardModule,
  ToolbarModule,
  TagModule,
  PaginatorModule,
  MenuModule,
  MenubarModule,
  ChartModule,
  PasswordModule,
  MessageModule,
  FileUploadModule,
  ProgressSpinnerModule
];

@NgModule({
  imports: [...PRIMENG_MODULES],
  exports: [...PRIMENG_MODULES]
})
export class PrimeNGModulesModule { }
