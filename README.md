# Gas El Volcan - Frontend React

Aplicación React + Vite de la tienda Gas El Volcan. Está conectada a los seis microservicios Spring Boot del backend: `auth`, `usuarios`, `catalogo`, `pedido`, `pago` y `formulario`.

## Requisitos

- Node.js 20 o superior.
- MySQL/MariaDB activo (XAMPP, por ejemplo).
- Backend levantado. El orden recomendado es: `usuarios`, `auth`, `catalogo`, `pedido`, `formulario`, `pago`.
- Una cuenta `ADMIN` creada en `usuarios` para usar el panel administrativo. Por defecto los datos de ejemplo usan `admin@gaselvolcan.cl` / `Admin1234!`; si su backend usa otras credenciales, cámbielas al iniciar sesión.

## Configuración

Copie el archivo de ejemplo y ajuste las URLs si es necesario:

```powershell
Copy-Item .env.example .env.local
```

Contenido de `.env.example`:

```env
VITE_AUTH_API_URL=http://localhost:9090
VITE_CATALOGO_API_URL=http://localhost:9091
VITE_USUARIOS_API_URL=http://localhost:9092
VITE_FORMULARIO_API_URL=http://localhost:9093
VITE_PAGO_API_URL=http://localhost:9094
VITE_PEDIDO_API_URL=http://localhost:9095
```

El backend permite CORS desde `http://localhost:5173`. Si inicia Vite en otro origen, configure `APP_CORS_ALLOWED_ORIGIN` en los servicios del backend.

## Ejecución

```powershell
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

## Servicios conectados

| Servicio | Uso en el frontend |
| --- | --- |
| `auth` | Login, registro y validación de sesión. |
| `usuarios` | Perfil del usuario, listado de usuarios y gestión de roles y eliminación de usuarios. |
| `catalogo` | Catálogo público y creación, edición, ajuste de stock y eliminación de productos. |
| `pedido` | Creación de pedidos, historial, listado administrativo y cambio de estado. |
| `pago` | Registro de pagos, confirmación de pagos en efectivo y reembolsos. |
| `formulario` | Envío de mensajes de contacto y gestión de mensajes en el panel administrativo. |

Los roles del backend se traducen en el frontend así: `ADMIN` → `admin`, `VENDEDOR` → `vendedor` y `USER` → `cliente`.

El panel administrativo incluye las pestañas de productos, órdenes, pagos y mensajes. Las pestañas de usuarios, categorías y reportes son exclusivas del rol `ADMIN`. Los pagos en efectivo quedan pendientes hasta que un administrador o vendedor los confirme.

## Pruebas y calidad

```powershell
npm run test:run
npm run coverage
npm run lint
npm run build
```

Las pruebas usan un entorno simulado y no requieren el backend levantado. La integración real se valida iniciando los microservicios con sus bases correspondientes. Los módulos nuevos de conexión (servicios HTTP y paneles de pagos y mensajes) mantienen una cobertura superior al 80% en sentencias, ramas, funciones y líneas.

## Producción

`.env.production` define rutas relativas que deben ser resueltas por el proxy inverso del despliegue. Ajústelas según los nombres reales de cada servicio en su entorno.
