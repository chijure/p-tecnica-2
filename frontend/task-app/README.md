# Tasker (Angular 17)

Aplicación frontend en Angular 17+ para consumir una API REST Laravel de gestión de tareas con autenticación JWT.

## Stack
- Angular 17 (standalone components)
- TypeScript estricto
- Angular Router
- HttpClient + interceptors
- Reactive Forms
- RxJS/Signals ligeros
- SCSS

## Requisitos previos
- Node.js >= 18.13
- npm >= 9
- API Laravel corriendo en `http://localhost:8000` (configurable)

## Instalación
```bash
cd frontend/task-app
npm install
```

## Configurar API base URL
Edita `src/environments/environment.ts` y `environment.prod.ts`:
```ts
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:8000/api'
};
```

## Correr en desarrollo
```bash
npm start
# o
ng serve --port 4200
```
La app estará en `http://localhost:4200`.

## Build producción
```bash
npm run build
```
Archivos generados en `dist/task-app`.

## Tests unitarios
```bash
npm test
```
Usa Karma + Jasmine. Incluye pruebas para AuthService, TaskService y guards de rutas.

## Estructura
```
src/app/
  core/          // servicios base, guards, interceptor, modelos
  features/
    auth/        // login & registro
    tasks/       // listado, creación, edición
  shared/        // UI reutilizable
  layout/        // shell principal
  app.routes.ts  // rutas standalone
```

## Rutas principales
- `/login`
- `/register`
- `/tasks`
- `/tasks/new`
- `/tasks/:id/edit`

## Flujo de autenticación
- Token JWT se guarda en `localStorage` (`tasker_token`).
- Interceptor agrega `Authorization: Bearer <token>` a peticiones.
- 401 fuerza `logout` y redirección a `/login`.
- Al recargar, si hay token se llama a `/api/me` para restaurar sesión.

## Endpoints esperados
- `POST /api/register`
- `POST /api/login`
- `GET /api/me`
- `GET /api/tasks`
- `POST /api/tasks`
- `GET /api/tasks/{id}`
- `PUT /api/tasks/{id}`
- `PATCH /api/tasks/{id}/complete`
- `DELETE /api/tasks/{id}`

## Credenciales de prueba
Si tu API tiene seeds, ajusta aquí. Ejemplo:
- email: `test@example.com`
- password: `password`

## Notas
- No usa NgRx ni librerías pesadas.
- Componentes standalone listos para ampliarse.
- Estilos mínimos y responsivos en `src/styles.scss`.
