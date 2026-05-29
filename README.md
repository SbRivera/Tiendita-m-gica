# Tiendita Mágica

Web app escalable para gestión de inventario y ventas de tienda pequeña.

## Stack

- Frontend: React + TypeScript + Vite + TailwindCSS
- Backend: Node.js + Express + TypeScript
- DB: MySQL

## Estructura

- `database/` : scripts SQL de base de datos
- `backend/`  : API REST, lógica de negocio, subida de imágenes
- `frontend/` : interfaz Admin y Vendedor

## Funcionalidades implementadas

- Login básico sin contraseña (selección de perfil)
- Panel Admin
  - CRUD de vendedores (activar/desactivar)
  - CRUD de productos
  - Subida de imagen por producto
  - Gestión de categorías
  - Vista de inventario
  - Historial de premios
- Panel Vendedor
  - Registro de ventas con múltiples productos
  - Selección de cliente opcional
  - Alta rápida de clientes
  - Descuento automático de stock
  - Historial de ventas
- Sistema de puntos
  - 1 punto por cada $0.25 gastados
  - acumulación por cliente
  - ruleta al llegar a 10 puntos
  - premio descuenta stock
  - historial de premios en BD

## 1) Requisitos previos

- Node.js 18+
- MySQL 8+
- npm

## 2) Configurar base de datos MySQL

1. Crear DB y tablas ejecutando:

```sql
SOURCE /ruta/al/proyecto/database/schema.sql;
```

En Windows (MySQL CLI):

```bash
mysql -u root -p < database/schema.sql
```

2. Verificar que existe la DB `tiendita_magica`.

## 3) Configurar backend

1. Ir a backend:

```bash
cd backend
```

2. Instalar dependencias:

```bash
npm install
```

3. Crear variables de entorno:

```bash
copy .env.example .env
```

4. Editar `.env` con credenciales MySQL reales:

```env
PORT=4000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu_contraseña
DB_NAME=tiendita_magica
UPLOADS_DIR=uploads
APP_URL=http://localhost:4000
```

5. Ejecutar backend en desarrollo:

```bash
npm run dev
```

## 4) Configurar frontend

1. Ir a frontend:

```bash
cd ../frontend
```

2. Instalar dependencias:

```bash
npm install
```

3. Crear variables de entorno:

```bash
copy .env.example .env
```

4. Editar `.env`:

```env
VITE_API_URL=http://localhost:4000/api
```

5. Ejecutar frontend:

```bash
npm run dev
```

## 5) Build para producción

Backend:

```bash
cd backend
npm run build
npm start
```

Frontend:

```bash
cd frontend
npm run build
npm run preview -- --host 0.0.0.0 --port 5173
```

## 6) Usuarios de ejemplo

En `schema.sql` ya se inserta:

- `Administrador` (rol admin)

Desde Admin puedes crear vendedores.

## 7) Endpoints principales

- Auth: `/api/auth/users`, `/api/auth/login`
- Users: `/api/users`
- Products: `/api/products`, `/api/products/categories`
- Clients: `/api/clients`
- Sales: `/api/sales`
- Prizes: `/api/prizes`, `/api/prizes/spin`

## 8) Despliegue en VM en red local

El backend ya escucha en `0.0.0.0`.

Para acceso desde otros equipos:

1. Asignar IP fija a la VM.
2. Abrir firewall de la VM para puertos:
   - `4000` (backend)
   - `5173` (si usas Vite preview/dev) o `80/443` si publicas por Nginx.
3. Configurar frontend para consumir:

```env
VITE_API_URL=http://IP_FIJA_VM:4000/api
```

4. Verificar conectividad desde cliente:

```bash
ping IP_FIJA_VM
curl http://IP_FIJA_VM:4000/api/auth/users
```

## 9) Escenario red principal + router secundario (viabilidad)

Sí, es viable, pero depende de enrutamiento y aislamiento de redes.

Revisar:

1. Que exista ruta entre subredes (red principal ↔ red del router secundario).
2. Que el router secundario NO tenga aislamiento AP/client isolation activado.
3. Si hay doble NAT, configurar rutas estáticas o modo bridge/AP en el router secundario.
4. Que firewall de VM y del host físico permitan tráfico entrante.
5. Que ambos segmentos tengan gateway correcto y no haya conflicto de IPs.

Si todo eso está correcto, los clientes desde la red del router secundario podrán usar la app sin problema.

## 10) Próximas mejoras recomendadas

- Autenticación real (JWT + contraseña)
- Roles y permisos por endpoint
- Auditoría de acciones
- Paginación y filtros avanzados
- Reportes exportables (PDF/Excel)
- Docker Compose (app + mysql + nginx)
