# p-tecnica-2 monorepo

Repo con tres piezas:
- `backend/` API Laravel (JWT + MySQL).
- `frontend/task-app/` SPA Angular web.
- `mobile/` app Ionic/Angular + Capacitor (offline-first con SQLite).

## Requisitos rápidos
- Node.js 18+ y npm 9+.
- PHP 8.2+, Composer, MySQL 8 para el backend.
- Ionic CLI (`npm i -g @ionic/cli`) y Android SDK si vas a correr en emulador/dispositivo.

## Levantar todo en local (resumen)
1) **API**
   ```bash
   cd backend
   composer install
   cp .env.example .env    # ajusta DB y JWT
   php artisan key:generate
   php artisan jwt:secret
   php artisan migrate --seed
   php artisan serve       # http://localhost:8000
   ```
2) **Web**
   ```bash
   cd frontend/task-app
   npm install
   npm start               # http://localhost:4200
   ```
3) **Mobile**
   ```bash
   cd mobile
   npm install
   ionic serve             # http://localhost:8100 (modo web)
   npx cap add android     # primera vez
   npx cap sync
   ionic capacitor run android --livereload --external
   ```

## Configuración de endpoints
- Web: `frontend/task-app/src/environments/environment*.ts` → `apiBaseUrl`.
- Mobile: `mobile/src/environments/environment*.ts` → `apiBaseUrl`.
- Backend: `.env` → variables de DB y JWT.

## Documentación específica
- Detalles y rutas del API: `backend/README.md`
- Guía SPA Angular: `frontend/task-app/README.md`
- Guía app móvil offline: `mobile/README.md`
