# RentCar · Backend

API REST para una plataforma de alquiler de vehículos entre particulares: los **vendedores** publican coches, motos o furgonetas con los días disponibles y los **clientes** los reservan, valoran, comentan y guardan en favoritos.

**Stack:** Node.js · Express · MongoDB (Mongoose) · JWT · bcrypt

## Funcionalidades

- Registro e inicio de sesión con contraseñas cifradas (bcrypt) y tokens JWT firmados.
- Roles `customer`, `seller` y `admin`, con permisos en cada acción.
- CRUD de vehículos con filtros (tipo, combustible, cambio, estilo, nombre, días).
- Reservas por día de la semana: el vendedor las aprueba o rechaza y, al aprobar una, se rechazan las demás del mismo día.
- Valoraciones (0-5) con nota media, comentarios y favoritos.

## Puesta en marcha en local

Requisitos: Node 20 o superior y MongoDB (o Docker).

```bash
yarn install
cp .env.example .env      # rellena TOKEN_SECRET
docker compose up -d      # opcional: arranca MongoDB en Docker
yarn dev
```

La API queda en `http://localhost:8080`.

### Datos de demostración

```bash
yarn seed
```

Crea vehículos con fotos, opiniones, reservas y estas cuentas de prueba (contraseña `demo1234`):

| Cuenta                      | Rol         |
| --------------------------- | ----------- |
| `cliente@rentcar.demo`      | Cliente     |
| `propietaria@rentcar.demo`  | Propietaria |

Se puede ejecutar las veces que haga falta: borra la demo anterior y la vuelve a crear, sin tocar el resto de usuarios. Usa la base de datos de `MONGODB_URI`.

### Variables de entorno

| Variable       | Descripción                                                    |
| -------------- | -------------------------------------------------------------- |
| `TOKEN_SECRET` | Clave para firmar los JWT (obligatoria)                        |
| `MONGODB_URI`  | URL de MongoDB (por defecto `mongodb://localhost:27017/rentcar`) |
| `PORT`         | Puerto (por defecto `8080`)                                    |
| `CORS_ORIGIN`  | Dominios del frontend permitidos, separados por comas          |

## Endpoints

Todas las rutas, salvo `/`, `/health`, `/auth/login`, `/auth/signup` y `GET /posts`, requieren la cabecera `Authorization: Bearer <token>`.

| Método | Ruta                             | Descripción                                    |
| ------ | -------------------------------- | ---------------------------------------------- |
| POST   | `/auth/signup`                   | Registro → devuelve token                      |
| POST   | `/auth/login`                    | Login → devuelve token                         |
| GET    | `/posts`                         | Listado público con filtros por query string   |
| GET    | `/posts/:id`                     | Detalle con valoración, comentarios y reservas |
| POST   | `/posts`                         | Crear vehículo con fotos por URL (seller)      |
| PUT    | `/posts/:id`                     | Editar vehículo (dueño o admin)                |
| DELETE | `/posts/:id`                     | Borrar vehículo (dueño o admin)                |
| POST   | `/posts/:id/favs`                | Añadir o quitar de favoritos                   |
| POST   | `/posts/:postId/comments`        | Comentar (customer)                            |
| DELETE | `/posts/comments/:commentId`     | Borrar comentario (autor o admin)              |
| POST   | `/posts/valorations/:postId`     | Valorar 0-5 (customer)                         |
| POST   | `/posts/:postId/request`         | Reservar un día (customer)                     |
| PUT    | `/posts/:requestId/request`      | Cambiar estado de una reserva                  |
| GET    | `/user/me`                       | Datos del usuario autenticado                  |
| GET    | `/user/me/request`               | Reservas del usuario (o de sus vehículos)      |
| GET    | `/user`                          | Listado de usuarios (admin)                    |
| DELETE | `/user/:id`                      | Borrar usuario (admin)                         |

## Despliegue

- **Base de datos:** MongoDB Atlas (plan gratuito M0).
- **API:** Render (Web Service). Build: `yarn install` · Start: `yarn start` · Health check: `/health`.
  Configura `TOKEN_SECRET`, `MONGODB_URI` y `CORS_ORIGIN` en las variables de entorno.
