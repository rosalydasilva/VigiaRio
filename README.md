# VigíaRío Iquitos — Plataforma de monitoreo y atención de incidencias fluviales

Proyecto integrador Full Stack para registrar niveles de los ríos Amazonas, Itaya y Nanay, generar alertas por sector, recibir reportes de vecinos y organizar la atención de brigadistas.

> **Adaptación solicitada:** el documento académico original pide MySQL. Esta versión utiliza **SQLite**. SQLite funciona como archivo persistente y no requiere un contenedor de base de datos separado; por eso Docker ejecuta dos servicios (API y frontend), no tres.

## 1. Tecnologías
- Frontend: React 18, Vite, React Router, Axios, Recharts y Lucide.
- Backend: Node.js 20, Express, JWT, bcryptjs y express-validator.
- Base de datos: SQLite con `better-sqlite3`.
- Despliegue: Docker Compose; API y frontend Nginx.

## 2. Estructura
```text
VigiaRio/
├── api/
│   ├── src/config/          # Inicialización y conexión SQLite
│   ├── src/controllers/     # Controladores HTTP
│   ├── src/middlewares/     # Autenticación, roles y errores
│   ├── src/repositories/    # Consultas de persistencia
│   ├── src/routes/          # Rutas REST
│   ├── src/services/        # Reglas de negocio
│   ├── docs/                # Endpoints y colección Postman
│   └── Dockerfile
├── db/01_schema.sql         # Tablas, claves, índices y vista
├── web/src/                 # Aplicación React
├── docker-compose.yml
└── README.md
```

## 3. Ejecutar con Docker
Requisitos: Docker Desktop iniciado.

En PowerShell, desde la carpeta raíz `VigiaRio`:
```powershell
Copy-Item .env.example .env
docker compose up --build
```
Abre `http://localhost:8080`. La API se comprueba en `http://localhost:8080/api/health`.

Para detener: `docker compose down`. Los datos SQLite permanecen en el volumen `vigiario_data`. Para borrar la base de demostración y recrearla desde cero: `docker compose down -v` y luego `docker compose up --build`.

## 4. Ejecutar localmente sin Docker
Requisito: Node.js 20 o superior.

Terminal 1 — API:
```powershell
Set-Location api
Copy-Item .env.example .env
npm install
npm run dev
```

Terminal 2 — frontend:
```powershell
Set-Location web
Copy-Item .env.example .env
npm install
npm run dev
```
Abre la URL que muestre Vite, normalmente `http://localhost:5173`.

## 5. Usuarios de demostración
| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@vigiario.pe | Admin123! |
| Administrador | admin2@vigiario.pe | Admin123! |
| Administrador | coord@vigiario.pe | Admin123! |
| Brigadista | brigadista@vigiario.pe | Brigada123! |
| Brigadista | brigadista2@vigiario.pe | Brigada123! |
| Brigadista | brigadista3@vigiario.pe | Brigada123! |
| Vecino | vecino@vigiario.pe | Vecino123! |
| Vecino | vecino2@vigiario.pe | Vecino123! |
| Vecino | vecino3@vigiario.pe | Vecino123! |

Son cuentas académicas de demostración. Cambia las contraseñas y el secreto JWT antes de cualquier uso real.

## 6. Funcionalidades
- Registro público de vecinos e inicio de sesión JWT con expiración de 2 horas.
- Roles `admin`, `brigadista` y `vecino`; contraseñas con bcrypt y usuarios desactivados bloqueados al autenticar.
- Consulta pública de mapa esquemático de sectores y alertas, sin datos personales (`/mapa-publico`).
- Gestión de sectores: alta, edición y eliminación.
- Registro e historial de lecturas de los tres ríos.
- Alertas calculadas al registrar una lectura: roja si diferencia >= 0 m; naranja si >= -0.50 m; amarilla si >= -1.00 m; sin alerta por debajo de -1.00 m.
- Reportes de inundación, vivienda afectada, agua, víveres y evacuación.
- Transiciones permitidas: `pendiente → en_atencion → atendido`; actualización y registro de atención dentro de una transacción.
- Vecinos consultan solo sus reportes; brigadistas gestionan la atención; administradores gestionan sectores y usuarios.
- Panel administrativo con indicadores, gráficos de niveles, reportes por tipo/estado, resumen por sector y promedio de atención.
- Estados de carga, error y vacío en las vistas de consulta principales.

## 7. Base de datos SQLite
Tablas: `usuarios`, `sectores`, `lecturas_nivel`, `alertas`, `reportes`, `atenciones`. Incluye claves foráneas, índices y vista `v_resumen_sector`. La API crea las tablas y los datos de demostración al primer inicio: 9 usuarios (3 por rol), 10 sectores en 4 distritos, 15 lecturas, 30 reportes y atenciones de ejemplo.

El esquema está en `db/01_schema.sql`; la inicialización y semilla con contraseñas bcrypt están en `api/src/config/database.js`. Detalles en `db/README.md`.

## 8. API y pruebas
Consulta `api/docs/ENDPOINTS.md`. La colección importable está en `api/docs/VigiaRio.postman_collection.json`. Las rutas protegidas usan `Authorization: Bearer <token>`. Consultas parametrizadas y respuestas HTTP diferenciadas para autenticación, permisos, validación y recursos inexistentes.

## 9. Git y entregables del equipo
El repositorio puede inicializarse con las ramas `main`, `develop` y `feature/<funcionalidad>`. El requisito académico solicita al menos 20 commits convencionales, 5 por integrante y 3 pull requests revisados. Esos registros deben realizarse en el GitHub real por los integrantes; no se deben inventar commits, autores ni aprobaciones. Crear el tag `v1.0.0` sobre `main` cuando la versión haya sido probada y aprobada por el equipo.

## 10. Alcance y limitaciones
- La vista geográfica es un mapa esquemático SVG construido con las coordenadas de los sectores de demostración; no es cartografía oficial ni navegación GPS.
- La foto del reporte se representa mediante `foto_url`; no se implementó almacenamiento de archivos.
- La lectura de niveles se registra desde la interfaz; la integración IoT, clasificación ML y notificaciones en tiempo real por Socket.IO son bonos opcionales no incluidos.
- El uso de SQLite reemplaza el motor MySQL solicitado en el enunciado y cambia la arquitectura Docker de tres servicios a dos. Confirmar esta adaptación con el docente.
- Las cotas y niveles de prueba son sintéticos y no deben utilizarse para decisiones de emergencia reales.

## 11. Sustentación sugerida (10 minutos)
1. Problema y solución VigíaRío (1 min).
2. Arranque Docker y estado de API (1 min).
3. Demo por roles: vecino crea reporte, brigadista registra lectura y atiende, admin revisa panel (4 min).
4. Explicar transacción de alertas y autorización por roles (2 min).
5. Mostrar ramas, commits y PR reales del equipo (1 min).
6. Limitaciones y mejoras futuras (1 min).
