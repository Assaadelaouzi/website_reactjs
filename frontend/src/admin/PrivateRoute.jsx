import React from 'react';
import { Navigate } from 'react-router-dom';

export default function PrivateRoute({ children }) {
  const token = localStorage.getItem('token'); // JWT token from login
  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}
