const repository=require('../repositories/public.repository');
function obtenerSectoresPublicos(){return repository.listarSectoresPublicos();}
function obtenerAlertasPublicas(){return repository.listarAlertasPublicas();}
module.exports={obtenerSectoresPublicos,obtenerAlertasPublicas};
