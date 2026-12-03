const service=require('../services/public.service');
function sectores(req,res,next){try{res.json(service.obtenerSectoresPublicos());}catch(error){next(error);}}
function alertas(req,res,next){try{res.json(service.obtenerAlertasPublicas());}catch(error){next(error);}}
module.exports={sectores,alertas};
