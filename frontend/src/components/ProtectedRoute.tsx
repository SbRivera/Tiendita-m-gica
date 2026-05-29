import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface Props {
  children: React.ReactNode;
  role?: 'admin' | 'vendor';
}

export default function ProtectedRoute({ children, role }: Props) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/vendor'} replace />;
  }
  return <>{children}</>;
}
