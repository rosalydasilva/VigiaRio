const jwt=require('jsonwebtoken');
const db=require('../config/database');
function autenticar(req,res,next){
 const header=req.headers.authorization||''; const token=header.startsWith('Bearer ')?header.slice(7):null;
 if(!token)return res.status(401).json({error:true,mensaje:'Debes iniciar sesión.'});
 try{const payload=jwt.verify(token,process.env.JWT_SECRET);const user=db.prepare('SELECT id,nombres,email,rol,activo FROM usuarios WHERE id=?').get(payload.id);if(!user||!user.activo)return res.status(401).json({error:true,mensaje:'Sesión inválida o usuario desactivado.'});req.user=user;next();}
 catch(e){return res.status(401).json({error:true,mensaje:'Token inválido o expirado.'});}
}
const autorizar=(...roles)=>(req,res,next)=>roles.includes(req.user.rol)?next():res.status(403).json({error:true,mensaje:'No tienes permiso para realizar esta acción.'});
module.exports={autenticar,autorizar};
