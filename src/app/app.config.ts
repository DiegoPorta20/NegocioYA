import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { providePrimeNG } from 'primeng/config';
import { ConfirmationService, MessageService } from 'primeng/api';
import Aura from '@primeuix/themes/aura';
import { definePreset } from '@primeuix/themes';

const CustomPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '{blue.50}',
      100: '{blue.100}',
      200: '{blue.200}',
      300: '{blue.300}',
      400: '{blue.400}',
      500: '{blue.500}',
      600: '{blue.600}',
      700: '{blue.700}',
      800: '{blue.800}',
      900: '{blue.900}',
      950: '{blue.950}'
    }
  }
});

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptorsFromDi()),
    provideAnimations(),
    providePrimeNG({
      theme: {
        preset: CustomPreset,
        options: {
          prefix: 'p',
          darkModeSelector: false,
          cssLayer: false
        }
      },
      ripple: true,
      inputVariant: 'outlined',
      translation: {
        accept: 'Aceptar',
        reject: 'Rechazar',
        cancel: 'Cancelar',
        clear: 'Limpiar',
        emptyMessage: 'No se encontraron resultados',
        emptyFilterMessage: 'No se encontraron resultados',
        startsWith: 'Comienza con',
        contains: 'Contiene',
        notContains: 'No contiene',
        endsWith: 'Termina con',
        equals: 'Igual a',
        notEquals: 'No es igual a',
        noFilter: 'Sin filtro',
        lt: 'Menor que',
        lte: 'Menor o igual a',
        gt: 'Mayor que',
        gte: 'Mayor o igual a',
        dateIs: 'Fecha es',
        dateIsNot: 'Fecha no es',
        dateBefore: 'Fecha es antes',
        dateAfter: 'Fecha es después',
        today: 'Hoy',
        weekHeader: 'Sm',
        firstDayOfWeek: 0,
        dayNames: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
        dayNamesShort: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
        dayNamesMin: ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá'],
        monthNames: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
        monthNamesShort: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
        chooseYear: 'Elegir Año',
        chooseMonth: 'Elegir Mes',
        chooseDate: 'Elegir Fecha',
        prevDecade: 'Década Anterior',
        nextDecade: 'Década Siguiente',
        prevYear: 'Año Anterior',
        nextYear: 'Año Siguiente',
        prevMonth: 'Mes Anterior',
        nextMonth: 'Mes Siguiente',
        prevHour: 'Hora Anterior',
        nextHour: 'Hora Siguiente',
        prevMinute: 'Minuto Anterior',
        nextMinute: 'Minuto Siguiente',
        prevSecond: 'Segundo Anterior',
        nextSecond: 'Segundo Siguiente',
        am: 'AM',
        pm: 'PM',
        passwordPrompt: 'Ingrese una contraseña',
        weak: 'Débil',
        medium: 'Media',
        strong: 'Fuerte',
        choose: 'Elegir',
        upload: 'Subir',
        pending: 'Pendiente',
        completed: 'Completado'
      }
    }),
    ConfirmationService,
    MessageService
  ]
};
