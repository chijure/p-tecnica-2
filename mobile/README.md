# Tasker Mobile (Ionic 8 + Angular 17 + Capacitor)

App móvil offline-first para gestión de tareas con autenticación JWT contra API Laravel y almacenamiento local en SQLite.

## Demo rápida
![Demo](docs/demo.gif)

## Stack
- Ionic 8 + Angular 17 (standalone components)
- Capacitor 6 (App, Network, Preferences, Android)
- SQLite: `@capacitor-community/sqlite`
- HTTP client + JWT interceptor
- Reactive Forms + Angular Router

## Requisitos previos
- Node.js >= 18
- Ionic CLI: `npm install -g @ionic/cli`
- Android SDK + Java 17 para builds Android
- Backend Laravel corriendo (ver base URL en `src/environments/*`)

## Instalación y ejecución
```bash
cd mobile
npm install
ionic serve            # navegador (usa jeep-sqlite en modo web si configuras)
ionic build            # genera web assets en www/
npx cap add android    # una sola vez
npx cap sync           # sincroniza plugins y web assets
ionic capacitor run android --livereload --external  # ejecutar en dispositivo/emulador
```

## Configuración de entorno
Edita `src/environments/environment.ts` y `environment.prod.ts`:
```ts
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:8000/api'
};
```

## API Laravel esperada
Rutas:
- POST `/api/register`
- POST `/api/login`
- GET `/api/me`
- CRUD `/api/tasks` (+ `PATCH /api/tasks/{id}/complete`)
Auth: JWT Bearer en header `Authorization: Bearer <token>`.

## Plugins usados
- `@capacitor-community/sqlite`
- `@capacitor/network`
- `@capacitor/preferences`
- `@capacitor/app` (para ciclo de vida si se requiere)

## Estructura principal
```
src/app/
  core/ (guards, interceptor, network, token storage, modelos)
  features/
    auth/ (login, register, auth service)
    tasks/ (UI, servicios remoto/local)
  database/sqlite/ (SQLiteService, TaskLocalRepository)
  sync/services/ (SyncService)
  app.routes.ts | app.component.ts
```

## Estrategia offline-first
- Todas las tareas se guardan en SQLite local.
- `syncStatus` por tarea: `synced | pending_create | pending_update | pending_delete`.
- Política de conflicto: **last-write-wins (servidor manda al final de sync)**.
- Flujo de sincronización (`SyncService`):
  1. Detecta red con `NetworkService` y token válido.
  2. Empuja pendientes en orden: create → update → delete.
  3. Refresca lista completa desde servidor y reemplaza SQLite (fuente de verdad remota tras el push).
- Offline: crear/editar/completar/eliminar funcionan y se marcan como pendientes.
- Online: se intenta llamada remota y se refleja en SQLite como `synced`.

## Tabla SQLite
Ubicada en `SQLiteService`:
```sql
CREATE TABLE IF NOT EXISTS tasks (
  local_id INTEGER PRIMARY KEY AUTOINCREMENT,
  server_id INTEGER,
  title TEXT NOT NULL,
  description TEXT,
  is_completed INTEGER NOT NULL DEFAULT 0,
  sync_status TEXT NOT NULL,
  deleted INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

## Comandos clave
- Crear proyecto (ya aplicado aquí): `ionic start tasker blank --type angular --capacitor`
- Servir: `ionic serve`
- Build web: `ionic build`
- Add Android: `npx cap add android`
- Sincronizar plugins/web: `npx cap sync`
- Ejecutar Android: `ionic capacitor run android`

## Limitaciones actuales
- No hay manejo de colisiones avanzadas; se usa last-write-wins.
- No se implementó refresco automático de token JWT (depende del backend).
- Las pruebas unitarias están configuradas pero sin casos específicos.

## Cómo demostrar la prueba técnica
1. Levanta backend Laravel con rutas anteriores y CORS permitido.
2. Ajusta `apiBaseUrl` en environment.
3. `npm install` y `ionic serve` para ver versión web.
4. Desconecta Internet: crea/edita tareas (quedan con badge `pending_*`).
5. Reconecta Internet y pulsa **Sync** en la toolbar: las tareas se suben y el estado pasa a `synced`.
6. Revisa SQLite con `@capacitor-community/sqlite` dev tools para ver persistencia.
