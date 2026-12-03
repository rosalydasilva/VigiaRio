function notFound(req,res){res.status(404).json({error:true,mensaje:'Ruta no encontrada.'});}
function errorHandler(err,req,res,next){console.error(err);res.status(err.status||500).json({error:true,mensaje:err.message||'Error interno del servidor.',detalles:[]});}
module.exports={notFound,errorHandler};
