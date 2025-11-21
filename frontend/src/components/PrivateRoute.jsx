// src/components/PrivateRoute.js
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getUsuario } from '../services/auth'; // Función que obtiene el usuario autenticado

// PrivateRoute now uses children so it works with <PrivateRoute><Page/></PrivateRoute>
const PrivateRoute = ({ children }) => {
  const usuario = getUsuario(); // Verifica si el usuario está autenticado (puede ser null)
  const location = useLocation();

  // Nota: quitamos la redirección automática al login para permitir acceder
  // a las vistas sin autenticación. Si existe un usuario y es admin, mantenemos
  // la lógica que evita que un admin entre en rutas de cliente (redirigiéndole a /admin).
  try {
    const isAdmin = usuario && (Number(usuario?.rol_id) === 1 || usuario?.rol === 'admin' || (usuario?.rol && usuario.rol.nombre === 'admin'));
    if (isAdmin) {
      const clientPaths = [
          '/bienvenida', '/meditacion', '/pomodoro', '/recompensas',
          '/sesion-grupal', '/tareas', '/sesiones-tareas'
        ];
      const cur = location.pathname || '/';
      const isClientPath = clientPaths.some(p => cur === p || cur.startsWith(p + '/'));
      const isAdminPath = cur === '/admin' || cur.startsWith('/admin');
      if (isClientPath && !isAdminPath) {
        // Redirigir admin a su panel
        return <Navigate to="/admin" replace />;
      }
    }
  } catch (e) {
    // Si hay un fallo al evaluar el rol, seguir con render por defecto
    console.error('Error evaluando rol en PrivateRoute:', e);
  }

  // Renderiza siempre los children, incluso si no hay usuario autenticado
  return children;
};

export default PrivateRoute;