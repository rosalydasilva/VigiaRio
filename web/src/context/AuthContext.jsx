import {createContext,useContext,useState} from 'react';import api from '../services/api';
const Ctx=createContext(null);
export function AuthProvider({children}){const [user,setUser]=useState(()=>JSON.parse(localStorage.getItem('vigiario_user')||'null'));const [token,setToken]=useState(()=>localStorage.getItem('vigiario_token'));
 async function login(email,password){const {data}=await api.post('/auth/login',{email,password});localStorage.setItem('vigiario_token',data.token);localStorage.setItem('vigiario_user',JSON.stringify(data.usuario));setToken(data.token);setUser(data.usuario);return data.usuario;}
 async function register(nombres,email,password){return api.post('/auth/registro',{nombres,email,password});}
 function logout(){localStorage.removeItem('vigiario_token');localStorage.removeItem('vigiario_user');setToken(null);setUser(null);}
 return <Ctx.Provider value={{user,token,login,register,logout}}>{children}</Ctx.Provider>}
export const useAuth=()=>useContext(Ctx);
