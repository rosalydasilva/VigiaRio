import {Navigate} from 'react-router-dom';import {useAuth} from '../context/AuthContext';
export default function Protected({roles,children}){const {user,token}=useAuth();if(!token||!user)return <Navigate to="/login" replace/>;if(roles&&!roles.includes(user.rol))return <Navigate to="/sin-permiso" replace/>;return children;}
