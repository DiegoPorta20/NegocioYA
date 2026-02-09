import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const isAuth = authService.getIsAuthenticated();
  console.log('🛡️ Guard verificando autenticación:', isAuth, 'para ruta:', state.url);

  if (isAuth) {
    console.log('✅ Guard: Usuario autenticado, permitiendo acceso');
    return true;
  }

  console.log('❌ Guard: Usuario no autenticado, redirigiendo a login');
  // Guardar la URL que intentó acceder para redirigir después del login
  router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
  return false;
};
