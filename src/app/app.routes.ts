import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { VentasComponent } from './pages/ventas/ventas.component';
import { ProductosComponent } from './pages/productos/productos.component';
import { InventarioComponent } from './pages/inventario/inventario.component';
import { ClientesComponent } from './pages/clientes/clientes.component';
import { ReportesComponent } from './pages/reportes/reportes.component';
import { ConfiguracionComponent } from './pages/configuracion/configuracion.component';
import { LoginComponent } from './pages/login/login.component';
import { RegistroComponent } from './pages/registro/registro.component';
import { LayoutComponent } from './components/layout/layout.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'registro', component: RegistroComponent },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent, data: { title: 'Dashboard' } },
      { path: 'ventas', component: VentasComponent, data: { title: 'Ventas' } },
      { path: 'productos', component: ProductosComponent, data: { title: 'Productos' } },
      { path: 'inventario', component: InventarioComponent, data: { title: 'Inventario' } },
      { path: 'clientes', component: ClientesComponent, data: { title: 'Clientes' } },
      { path: 'reportes', component: ReportesComponent, data: { title: 'Reportes' } },
      { path: 'configuracion', component: ConfiguracionComponent, data: { title: 'Configuración' } }
    ]
  },
  { path: '**', redirectTo: '/login' }
];
