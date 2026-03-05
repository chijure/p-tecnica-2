# Task Manager API (Laravel 12, Hexagonal + CQRS)

API REST para gestión de tareas con autenticación JWT.

## Stack
- PHP 8.2+
- Laravel 12
- MySQL 8
- JWT (`php-open-source-saver/jwt-auth`)
- Arquitectura Hexagonal + CQRS
- PHPUnit para pruebas automáticas

## Arquitectura (carpetas clave)
```
app/
  Domain/               # Entidades y puertos (interfaces de repositorio, servicios)
  Application/          # Casos de uso (commands/queries + handlers + DTOs)
  Infrastructure/       # Adaptadores: Eloquent, JWT, HTTP (controllers/requests), providers
routes/api.php          # Endpoints públicos
database/migrations     # Migraciones
tests/Feature, tests/Unit
```
Reglas cumplidas: dominio sin dependencias de Laravel, controllers delgados delegando a handlers, repositorios definidos en Domain y concretos en Infrastructure, separación Commands/Queries.

## Requisitos previos
- PHP 8.2+, Composer
- MySQL 8 en ejecución
- Extensiones PHP: intl, pdo_mysql

## Instalación
1) Instalar dependencias
```bash
composer install
```
2) Copiar y ajustar variables de entorno
```bash
cp .env.example .env
```
Configura en `.env`:
```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=tasks_api
DB_USERNAME=tasks_user
DB_PASSWORD=secret
```
3) Generar claves y JWT secret
```bash
php artisan key:generate
php artisan jwt:secret
```
4) Ejecutar migraciones (+ seed opcional)
```bash
php artisan migrate
php artisan db:seed   # crea usuario demo: demo@example.com / password
```

## Ejecutar servidor
```bash
php artisan serve
```
La API queda en `http://localhost:8000`.

### Swagger / OpenAPI
- UI (L5-Swagger): `http://localhost:8000/api/documentation`
- Esquema estático: `http://localhost:8000/openapi.yaml`
- Si editas `public/openapi.yaml`, copia a `storage/api-docs/api-docs.yaml` (se usa en L5-Swagger).

## Endpoints principales
Auth:
- POST `/api/register` (name, email, password, password_confirmation)
- POST `/api/login` (email, password)
- GET  `/api/me` (JWT requerido)

Tasks (JWT requerido):
- GET  `/api/tasks` (`?page=1&per_page=10`)
- POST `/api/tasks` (title, description?)
- GET  `/api/tasks/{id}`
- PUT  `/api/tasks/{id}` (title?, description?, is_completed?)
- PATCH `/api/tasks/{id}/complete`
- DELETE `/api/tasks/{id}`

## Ejemplos con curl
```bash
# Registro
curl -X POST http://localhost:8000/api/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com","password":"secret123","password_confirmation":"secret123"}'

# Login
TOKEN=$(curl -s -X POST http://localhost:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","password":"secret123"}' | jq -r '.data.token')

# Crear tarea
curl -X POST http://localhost:8000/api/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Primera tarea","description":"demo"}'

# Completar tarea
curl -X PATCH http://localhost:8000/api/tasks/1/complete \
  -H "Authorization: Bearer $TOKEN"
```

## Pruebas
```bash
php artisan test
```
Incluye tests de feature (auth + tareas + protección de rutas) y unitarios (handlers + queries).

## Decisiones de diseño
- Hexagonal: dominio puro con entidades y puertos; infraestructura implementa Eloquent y JWT como detalles.
- CQRS simple: comandos para mutaciones, queries para lecturas; handlers individuales.
- Controllers solo coordinan requests/responses y delegan a handlers.
- Validación mediante Form Requests específicos por endpoint.
- Respuestas JSON consistentes `{ success, message, data }` y manejo de errores centralizado en `bootstrap/app.php`.

## Próximos pasos sugeridos
- Añadir paginación/filters en listado de tareas.
- Configurar CI con `php artisan test` y `phpstan`.
- Exponer colección OpenAPI/Swagger si se requiere documentación interactiva.
