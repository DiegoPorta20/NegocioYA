import { Injectable } from '@angular/core';
import { Router, NavigationStart } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { filter } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class DialogManagerService {
  constructor(
    private router: Router,
    private dialog: MatDialog
  ) {
    // Cerrar todos los diálogos cuando se inicia una navegación
    this.router.events
      .pipe(filter(event => event instanceof NavigationStart))
      .subscribe(() => {
        this.dialog.closeAll();
      });
  }
}
