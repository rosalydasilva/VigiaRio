
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

const dbPath = process.env.DB_PATH || './data/vigiario.db';
const absolutePath = path.resolve(dbPath);

fs.mkdirSync(path.dirname(absolutePath), { recursive: true });

const db = new Database(absolutePath);

db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');

db.exec(
  fs.readFileSync(
    path.resolve(__dirname, '../../../db/01_schema.sql'),
    'utf8'
  )
);

function seed() {
  const count = db.prepare('SELECT COUNT(*) n FROM usuarios').get().n;
  if (count) return;

  const addUser = db.prepare(`
    INSERT INTO usuarios (nombres, email, password_hash, rol)
    VALUES (?, ?, ?, ?)
  `);

  const users = [
    ['Administrador General', 'admin@vig ia rio.pe', 'Admin123!', 'admin'],
    ['Administrador de Turno', 'admin2@vigiar io.pe', 'Admin123!', 'admin'],
    ['Coordinación Municipal', 'coord@vigiar io.pe', 'Admin123!', 'admin'],
    ['Brigadista Juan', 'brigadista@vigiar io.pe', 'Brigada123!', 'brigadista'],
    ['Brigadista María', 'brigadista2@vigiar io.pe', 'Brigada123!', 'brigadista'],
    ['Brigadista Pedro', 'brigadista3@vigiar io.pe', 'Brigada123!', 'brigadista'],
    ['Vecino de Belén', 'vecino@vigiar io.pe', 'Vecino123!', 'vecino'],
    ['Vecina de Punchana', 'vecino2@vigiar io.pe', 'Vecino123!', 'vecino'],
    ['Vecino de San Juan', 'vecino3@vigiar io.pe', 'Vecino123!', 'vecino']
  ];

  const cleanEmail = e => e.replaceAll(' ', '');

  for (const u of users) {
    addUser.run(u[0], cleanEmail(u[1]), bcrypt.hashSync(u[2], 10), u[3]);
  }

  const sectors = [
    ['Belén Zona Baja', 'Belén', 'Amazonas', 115.0, -3.768, -73.247],
    ['Belén Pueblo Libre', 'Belén', 'Itaya', 116.2, -3.776, -73.249],
    ['Bagazán', 'Belén', 'Amazonas', 114.8, -3.762, -73.241],
    ['Bellavista Nanay', 'Punchana', 'Nanay', 117.1, -3.704, -73.257],
    ['Masusa', 'Punchana', 'Nanay', 118.0, -3.711, -73.253],
    ['Versalles', 'Punchana', 'Amazonas', 116.4, -3.735, -73.251],
    ['San Juan Centro', 'San Juan Bautista', 'Itaya', 119.0, -3.785, -73.279],
    ['Santo Tomás', 'San Juan Bautista', 'Nanay', 120.0, -3.735, -73.302],
    ['Moronacocha', 'Iquitos', 'Nanay', 118.5, -3.748, -73.269],
    ['Centro de Iquitos', 'Iquitos', 'Amazonas', 121.0, -3.749, -73.243]
  ];

  const safeSectors = sectors.map((s, i) =>
    s.map((v, j) =>
      j === 4
        ? [-3.768, -3.776, -3.762, -3.704, -3.711, -3.735, -3.785, -3.735, -3.748, -3.749][i]
        : j === 5
          ? [-73.247, -73.249, -73.241, -73.257, -73.253, -73.251, -73.279, -73.302, -73.269, -73.243][i]
          : v
    )
  );

  const addSector = db.prepare(`
    INSERT INTO sectores (nombre, distrito, rio, cota_m, latitud, longitud)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  for (const s of safeSectors) addSector.run(...s);

  const addReading = db.prepare(`
    INSERT INTO lecturas_nivel (rio, nivel_m, fecha_hora, registrado_por)
    VALUES (?, ?, datetime('now', ?), ?)
  `);

  const rios = [
    ['Amazonas', 115.35],
    ['Itaya', 116.35],
    ['Nanay', 117.35]
  ];

  for (let i = 0; i < 15; i++) {
    const r = rios[i % 3];
    addReading.run(r[0], r[1] + (i % 5) * 0.04, `-${15 - i} hours`, 4);
  }

  const addReport = db.prepare(`
    INSERT INTO reportes
      (vecino_id, sector_id, tipo, descripcion, estado, creado_en)
    VALUES (?, ?, ?, ?, ?, datetime('now', ?))
  `);

  const tipos = ['inundacion', 'vivienda_afectada', 'agua', 'viveres', 'evacuacion'];

  for (let i = 0; i < 30; i++) {
    addReport.run(
      7 + (i % 3),
      1 + (i % 10),
      tipos[i % 5],
      [
        'Agua acumulada en la calle y dificulta el tránsito.',
        'Vivienda afectada por el ingreso de agua.',
        'Se necesita apoyo para abastecimiento familiar.'
      ][i % 3],
      ['pendiente', 'en_atencion', 'atendido'][i % 3],
      `-${30 - i} hours`
    );
  }

  // Corrección: la fecha se genera con CURRENT_TIMESTAMP
  // como respaldo si SQLite no puede interpretar el modificador.
  const addAttention = db.prepare(`
    INSERT INTO atenciones
      (reporte_id, brigadista_id, accion, fecha_hora)
    VALUES (?, ?, ?, COALESCE(datetime('now', ?), CURRENT_TIMESTAMP))
  `);

  for (let i = 1; i <= 30; i++) {
    const estado = ['pendiente', 'en_atencion', 'atendido'][(i - 1) % 3];

    if (estado === 'en_atencion') {
      addAttention.run(
        i,
        4 + (i % 3),
        'Se realizó la primera inspección del sector.',
        `-${29 - i} hours`
      );
    }

    if (estado === 'atendido') {
      addAttention.run(
        i,
        4 + (i % 3),
        'Se verificó la incidencia y se coordinó apoyo.',
        `-${29 - i} hours`
      );

      addAttention.run(
        i,
        4 + ((i + 1) % 3),
        'Se completó la atención y se confirmó la asistencia.',
        `-${28 - i} hours`
      );
    }
  }

  // Generar alertas iniciales a partir de la última lectura de cada río.
  const latest = db.prepare(`
    SELECT * FROM lecturas_nivel
    WHERE rio = ?
    ORDER BY id DESC
    LIMIT 1
  `);

  const addAlert = db.prepare(`
    INSERT INTO alertas (sector_id, lectura_id, nivel, activa)
    VALUES (?, ?, ?, 1)
  `);

  for (const rio of ['Amazonas', 'Itaya', 'Nanay']) {
    const l = latest.get(rio);

    for (const s of db.prepare('SELECT * FROM sectores WHERE rio = ?').all(rio)) {
      const d = l.nivel_m - s.cota_m;
      const a = d >= 0
        ? 'roja'
        : d >= -0.5
          ? 'naranja'
          : d >= -1
            ? 'amarilla'
            : null;

      if (a) addAlert.run(s.id, l.id, a);
    }
  }
}

seed();

module.exports = db;
