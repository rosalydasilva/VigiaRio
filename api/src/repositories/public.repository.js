const db = require('../config/database');

function listarSectoresPublicos(){
  return db.prepare('SELECT id,nombre,distrito,rio,cota_m,latitud,longitud FROM sectores ORDER BY distrito,nombre').all();
}
function listarAlertasPublicas(){
  return db.prepare("SELECT a.id,a.nivel,a.creada_en,s.nombre AS sector,s.distrito,s.rio,l.nivel_m,l.fecha_hora,s.latitud,s.longitud FROM alertas a JOIN sectores s ON s.id=a.sector_id JOIN lecturas_nivel l ON l.id=a.lectura_id WHERE a.activa=1 ORDER BY CASE a.nivel WHEN 'roja' THEN 1 WHEN 'naranja' THEN 2 ELSE 3 END,a.creada_en DESC").all();
}
module.exports={listarSectoresPublicos,listarAlertasPublicas};
