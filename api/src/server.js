require('dotenv').config();
if(!process.env.JWT_SECRET)throw new Error('Configura JWT_SECRET en api/.env');
const express=require('express');const cors=require('cors');const helmet=require('helmet');const morgan=require('morgan');const routes=require('./routes');const {notFound,errorHandler}=require('./middlewares/errors');
const app=express();app.use(helmet());const allowedOrigins=(process.env.CLIENT_ORIGIN||'http://localhost:5173,http://localhost:8080').split(',').map(x=>x.trim());
app.use(cors({origin:(origin,cb)=>{if(!origin||allowedOrigins.includes(origin))return cb(null,true);cb(new Error('Origen no permitido por CORS'));}}));app.use(express.json({limit:'2mb'}));app.use(morgan('dev'));app.use('/api',routes);app.use(notFound);app.use(errorHandler);
const port=process.env.PORT||3000;app.listen(port,'0.0.0.0',()=>console.log(`VigíaRío API ejecutándose en puerto ${port}`));
