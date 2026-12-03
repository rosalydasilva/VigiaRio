const db=require('../config/database');
function registrarLectura({rio,nivel_m,registrado_por}){
 const tx=db.transaction(()=>{
  const result=db.prepare('INSERT INTO lecturas_nivel(rio,nivel_m,registrado_por) VALUES(?,?,?)').run(rio,nivel_m,registrado_por);
  const lecturaId=result.lastInsertRowid;
  const sectores=db.prepare('SELECT * FROM sectores WHERE rio=?').all(rio);
  const apagar=db.prepare('UPDATE alertas SET activa=0 WHERE sector_id=? AND activa=1');
  const crear=db.prepare('INSERT INTO alertas(sector_id,lectura_id,nivel,activa) VALUES(?,?,?,1)');
  const nuevas=[];
  for(const sector of sectores){apagar.run(sector.id);const diferencia=Number(nivel_m)-Number(sector.cota_m);const nivel=diferencia>=0?'roja':diferencia>=-0.5?'naranja':diferencia>=-1?'amarilla':null;if(nivel){crear.run(sector.id,lecturaId,nivel);nuevas.push({sector:sector.nombre,nivel});}}
  return {lecturaId,alertas:nuevas};
 });
 return tx();
}
module.exports={registrarLectura};
