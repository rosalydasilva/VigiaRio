# Base de datos SQLite

VigíaRío utiliza SQLite mediante `better-sqlite3`; no necesita un servidor de base de datos separado.

- `01_schema.sql`: crea las seis tablas, restricciones, claves foráneas, índices y la vista `v_resumen_sector`.
- Semillas ejecutadas desde `api/src/config/database.js`: crea 9 cuentas de prueba con contraseñas bcrypt, 10 sectores, 15 lecturas, 30 reportes y acciones de atención.
- El archivo de base de datos se crea automáticamente en `api/data/vigiario.db` al ejecutar localmente. En Docker se guarda en el volumen `vigiario_data`.

Las relaciones usan `ON DELETE CASCADE` para alertas ligadas a sectores/lecturas y atenciones ligadas a reportes; usan `ON DELETE RESTRICT` para conservar la trazabilidad de usuarios y sectores vinculados a reportes.

Para reiniciar los datos de demostración localmente, detén la API y elimina `api/data/vigiario.db`. En Docker, `docker compose down -v` elimina el volumen y todos sus datos.
