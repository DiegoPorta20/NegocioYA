# NegocioYA - Frontend Angular

Sistema de gestión empresarial con diseño responsive (Mobile, Tablet, Desktop)

## 🚀 Características

- ✅ Diseño responsive completo (Mobile-first, Tablet, Desktop)
- ✅ Integración con backend NestJS mediante API REST
- ✅ Autenticación JWT
- ✅ Sistema de gestión completo (Ventas, Productos, Inventario, Clientes, Reportes)
- ✅ Material Design con tema personalizado
- ✅ Logo y portada corporativa integrados

## 📱 Diseño Responsive

### Mobile (< 480px)
- Bottom navigation con 4 accesos rápidos
- Sidebar colapsable con overlay
- Diseño optimizado para pantallas pequeñas

### Tablet (768px - 1024px)
- Sidebar reducido (220px)
- Navegación optimizada
- Interfaz adaptativa

### Desktop (> 1024px)
- Sidebar completo (260px - 280px)
- Máximo aprovechamiento del espacio
- Contenido centrado con max-width

## 🔌 Conexión con Backend

### 1. Configurar Variables de Entorno

Edita `src/environments/environment.ts`:

\`\`\`typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api' // URL de tu backend NestJS
};
\`\`\`

### 2. Iniciar Backend

En la carpeta `negocio-ya_backend`:

\`\`\`bash
# Instalar dependencias
npm install

# Configurar .env
cp .env.example .env
# Editar .env con tus credenciales de base de datos

# Iniciar base de datos PostgreSQL
# docker-compose up -d (si usas Docker)

# Ejecutar migraciones
npm run migration:run

# Iniciar servidor
npm run start:dev
\`\`\`

El backend estará disponible en: `http://localhost:3000`

### 3. Activar Integración Backend

Edita `src/app/services/productos.service.ts`:

\`\`\`typescript
private useBackend = true; // Cambiar a true
\`\`\`

Haz lo mismo en:
- `ventas.service.ts`
- `clientes.service.ts`
- `dashboard.service.ts`

## 🎨 Recursos Visuales

### Logo
Ubicación: `public/img/logo.png`
- Se muestra en sidebar
- Se muestra en página de login
- 40x40px en sidebar, 120x120px en login

### Portada
Ubicación: `public/img/portada.png`
- Se muestra en página de login
- Fondo de la sección izquierda del login

## 🔐 Autenticación

### Credenciales de Prueba (Mock)
- Usuario: `admin`
- Contraseña: `admin123`

### Con Backend Real
Las credenciales se validarán contra la base de datos PostgreSQL del backend.

## 📦 Instalación

\`\`\`bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm start

# La aplicación se abrirá en http://localhost:4200
\`\`\`

## 🛠️ Scripts Disponibles

\`\`\`bash
npm start          # Inicia servidor de desarrollo
npm run build      # Compila para producción
npm test           # Ejecuta pruebas
npm run lint       # Ejecuta linter
\`\`\`

## 📚 Estructura del Proyecto

\`\`\`
src/
├── app/
│   ├── components/
│   │   └── layout/           # Layout responsive con sidebar
│   ├── pages/
│   │   ├── login/            # Página de autenticación
│   │   ├── dashboard/        # Panel principal con KPIs
│   │   ├── ventas/           # Sistema POS
│   │   ├── productos/        # Gestión de productos
│   │   ├── inventario/       # Control de stock
│   │   ├── clientes/         # Gestión de clientes
│   │   ├── reportes/         # Estadísticas y reportes
│   │   └── configuracion/    # Configuración del sistema
│   ├── services/
│   │   ├── api.service.ts         # Cliente HTTP base
│   │   ├── auth.service.ts        # Autenticación JWT
│   │   ├── productos.service.ts   # Gestión de productos
│   │   ├── ventas.service.ts      # Gestión de ventas
│   │   ├── clientes.service.ts    # Gestión de clientes
│   │   └── dashboard.service.ts   # Agregación de KPIs
│   ├── models/               # Interfaces TypeScript
│   └── environments/         # Configuración de entornos
└── styles.scss              # Estilos globales y tema

\`\`\`

## 🎯 Endpoints del Backend

### Autenticación
- `POST /api/auth/login` - Iniciar sesión

### Productos
- `GET /api/products` - Listar productos
- `POST /api/products` - Crear producto
- `PUT /api/products/:id` - Actualizar producto
- `DELETE /api/products/:id` - Eliminar producto

### Ventas
- `GET /api/sales` - Listar ventas
- `POST /api/sales` - Registrar venta
- `GET /api/sales/:id` - Detalle de venta

### Clientes
- `GET /api/clients` - Listar clientes
- `POST /api/clients` - Crear cliente
- `PUT /api/clients/:id` - Actualizar cliente
- `DELETE /api/clients/:id` - Eliminar cliente

### Dashboard
- `GET /api/dashboard/kpis` - Obtener KPIs
- `GET /api/dashboard/stats` - Estadísticas generales

## 🎨 Paleta de Colores

- **Primary (Azul Oscuro):** #10375C - Confianza y estructura
- **Accent (Turquesa):** #2AB7B7 - Acción y ventas
- **Neutral (Gris Carbón):** #4A4A4A - Estabilidad
- **Background:** #FFFFFF - Limpieza

## 🔧 Modo de Desarrollo

La aplicación funciona en dos modos:

### Modo Mock (Por defecto)
- Usa datos de prueba almacenados en los servicios
- No requiere backend
- Ideal para desarrollo y pruebas de UI

### Modo Backend
- Conecta con API REST de NestJS
- Requiere backend iniciado
- Datos persistentes en PostgreSQL
- Cambiar `useBackend = true` en los servicios

## 📱 Navegación

### Desktop
- Sidebar fijo en lateral izquierdo
- Todas las opciones visibles
- Hover effects y estados activos

### Tablet
- Sidebar reducido
- Iconos + texto
- Optimizado para pantallas medianas

### Mobile
- Sidebar oculto por defecto
- Bottom navigation con 4 items
- Overlay al abrir sidebar
- Gestos táctiles optimizados

## 🚀 Próximos Pasos

1. ✅ Conectar con backend NestJS
2. ✅ Implementar autenticación JWT
3. ✅ Diseño responsive completo
4. ⏳ Agregar más reportes y gráficas
5. ⏳ Implementar notificaciones push
6. ⏳ Modo offline con Service Workers
7. ⏳ Exportación de reportes PDF/Excel

## 📄 Licencia

Proyecto privado - NegocioYA © 2026
