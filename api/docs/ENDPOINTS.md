# API REST — VigíaRío

Base URL local: `http://localhost:3000/api`. En Docker el frontend accede mediante `/api`.

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/health` | Público | Estado de API y SQLite |
| GET | `/public/sectores` | Público | Sectores y coordenadas sin datos personales |
| GET | `/public/alertas` | Público | Alertas activas sin datos personales |
| POST | `/auth/registro` | Público | Crear cuenta de vecino |
| POST | `/auth/login` | Público | Login y JWT de 2 horas |
| GET | `/auth/perfil` | Autenticado | Perfil del usuario autenticado |
| GET | `/sectores` | Autenticado | Listar sectores |
| POST/PUT/DELETE | `/sectores` y `/sectores/:id` | Admin | Crear, editar y eliminar sectores |
| POST | `/lecturas` | Admin/brigadista | Registrar lectura y recalcular alertas en transacción |
| GET | `/lecturas?rio=&desde=&hasta=` | Autenticado | Historial filtrado de lecturas |
| GET | `/alertas?activa=true` | Autenticado | Alertas vigentes |
| POST | `/reportes` | Vecino | Crear reporte |
| GET | `/reportes?estado=&tipo=&sector=&page=&limit=` | Autenticado | Listado filtrado y paginado; vecino solo ve los suyos |
| PATCH | `/reportes/:id/estado` | Brigadista | Transición de estado y registro de atención en transacción |
| GET | `/reportes/:id/atenciones` | Autenticado | Historial de atenciones; vecino solo consulta sus reportes |
| GET | `/estadisticas` | Admin | Indicadores, gráficos, resumen y promedio de atención |
| GET | `/usuarios` | Admin | Listado de usuarios |
| PATCH | `/usuarios/:id` | Admin | Cambiar rol o activar/desactivar cuenta |

Las rutas protegidas reciben `Authorization: Bearer <token>`. Los errores de validación responden HTTP 422; falta de autenticación 401; falta de permiso 403; recurso inexistente 404.
