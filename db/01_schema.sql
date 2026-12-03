CREATE TABLE IF NOT EXISTS usuarios (
 id INTEGER PRIMARY KEY AUTOINCREMENT, nombres TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
 password_hash TEXT NOT NULL, rol TEXT NOT NULL CHECK(rol IN ('admin','brigadista','vecino')),
 activo INTEGER NOT NULL DEFAULT 1, creado_en TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS sectores (
 id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, distrito TEXT NOT NULL,
 rio TEXT NOT NULL CHECK(rio IN ('Amazonas','Itaya','Nanay')), cota_m REAL NOT NULL,
 latitud REAL NOT NULL, longitud REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS lecturas_nivel (
 id INTEGER PRIMARY KEY AUTOINCREMENT, rio TEXT NOT NULL CHECK(rio IN ('Amazonas','Itaya','Nanay')),
 nivel_m REAL NOT NULL, fecha_hora TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 registrado_por INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT
);
CREATE TABLE IF NOT EXISTS alertas (
 id INTEGER PRIMARY KEY AUTOINCREMENT, sector_id INTEGER NOT NULL REFERENCES sectores(id) ON DELETE CASCADE,
 lectura_id INTEGER NOT NULL REFERENCES lecturas_nivel(id) ON DELETE CASCADE,
 nivel TEXT NOT NULL CHECK(nivel IN ('amarilla','naranja','roja')), activa INTEGER NOT NULL DEFAULT 1,
 creada_en TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS reportes (
 id INTEGER PRIMARY KEY AUTOINCREMENT, vecino_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
 sector_id INTEGER NOT NULL REFERENCES sectores(id) ON DELETE RESTRICT,
 tipo TEXT NOT NULL CHECK(tipo IN ('inundacion','vivienda_afectada','agua','viveres','evacuacion')),
 descripcion TEXT NOT NULL, foto_url TEXT, estado TEXT NOT NULL DEFAULT 'pendiente'
 CHECK(estado IN ('pendiente','en_atencion','atendido')), creado_en TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS atenciones (
 id INTEGER PRIMARY KEY AUTOINCREMENT, reporte_id INTEGER NOT NULL REFERENCES reportes(id) ON DELETE CASCADE,
 brigadista_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
 accion TEXT NOT NULL, fecha_hora TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_reportes_estado ON reportes(estado);
CREATE INDEX IF NOT EXISTS idx_reportes_sector ON reportes(sector_id);
CREATE INDEX IF NOT EXISTS idx_lecturas_fecha ON lecturas_nivel(fecha_hora);
CREATE INDEX IF NOT EXISTS idx_alertas_activa ON alertas(activa);
CREATE VIEW IF NOT EXISTS v_resumen_sector AS
 SELECT s.id AS sector_id,s.nombre,s.distrito,s.rio,
 COUNT(DISTINCT r.id) AS total_reportes,
 COUNT(DISTINCT CASE WHEN r.estado='pendiente' THEN r.id END) AS pendientes,
 COUNT(DISTINCT CASE WHEN r.estado='atendido' THEN r.id END) AS atendidos,
 MAX(CASE WHEN a.activa=1 THEN 1 ELSE 0 END) AS alerta_activa
 FROM sectores s LEFT JOIN reportes r ON r.sector_id=s.id
 LEFT JOIN alertas a ON a.sector_id=s.id GROUP BY s.id;
