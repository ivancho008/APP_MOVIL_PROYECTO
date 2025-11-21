import React from 'react';
import { Navigate } from 'react-router-dom';
import { getUsuario } from '../services/auth';

// PublicRoute: if the user is authenticated, redirect to /bienvenida
export default function PublicRoute({ children }) {
  const usuario = getUsuario();

  if (usuario) {
    // If logged in, redirect to bienvenida and replace history entry so Back won't return here
    return <Navigate to="/bienvenida" replace />;
  }

  return children;
}
