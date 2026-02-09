import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { EmpresaService } from '../../services/empresa.service';
import { filter, map } from 'rxjs/operators';
import { TooltipModule } from 'primeng/tooltip';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet, TooltipModule, ButtonModule, RippleModule],
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss']
})
export class LayoutComponent implements OnInit {
  private authService = inject(AuthService);
  private empresaService = inject(EmpresaService);
  private router = inject(Router);

  sidebarOpen = signal(true);
  pageTitle = signal('Dashboard');
  private windowWidth = signal(typeof window !== 'undefined' ? window.innerWidth : 1024);

  get currentUser() {
    return this.authService.getCurrentUser();
  }

  get empresaActual() {
    return this.empresaService.empresaActual();
  }

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', () => {
        this.windowWidth.set(window.innerWidth);
        if (window.innerWidth > 768) {
          this.sidebarOpen.set(true);
        } else {
          this.sidebarOpen.set(false);
        }
      });

      // Estado inicial según tamaño de pantalla
      if (window.innerWidth <= 768) {
        this.sidebarOpen.set(false);
      }
    }
  }

  ngOnInit() {
    // Actualizar título según la ruta activa
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map(() => {
        let route = this.router.routerState.root;
        while (route.firstChild) {
          route = route.firstChild;
        }
        return route.snapshot.data['title'] || 'Dashboard';
      })
    ).subscribe(title => {
      this.pageTitle.set(title);
    });

    // Establecer título inicial
    const currentRoute = this.router.routerState.root.firstChild;
    if (currentRoute) {
      this.pageTitle.set(currentRoute.snapshot.data['title'] || 'Dashboard');
    }
  }

  isMobile(): boolean {
    return this.windowWidth() <= 768;
  }

  toggleSidebar(): void {
    this.sidebarOpen.update(open => !open);
  }

  closeMobileSidebar(): void {
    if (this.isMobile()) {
      this.sidebarOpen.set(false);
    }
  }

  setPageTitle(title: string): void {
    this.pageTitle.set(title);
  }

  getInitials(): string {
    const user = this.currentUser;
    if (!user?.fullName) return 'U';

    const names = user.fullName.split(' ');
    if (names.length >= 2) {
      return `${names[0][0]}${names[1][0]}`.toUpperCase();
    }
    return user.fullName.substring(0, 2).toUpperCase();
  }

  logout(): void {
    this.authService.logout();
  }
}
