import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface NavItem { label: string; to: string }

const adminNav: NavItem[] = [
  { label: 'Dashboard',  to: '/admin' },
  { label: 'Vendedores', to: '/admin/vendors' },
  { label: 'Productos',  to: '/admin/products' },
  { label: 'Inventario', to: '/admin/inventory' },
  { label: 'Premios',    to: '/admin/prizes' },
];

const vendorNav: NavItem[] = [
  { label: 'Nueva Venta',  to: '/vendor' },
  { label: 'Clientes',     to: '/vendor/clients' },
  { label: 'Mis Ventas',   to: '/vendor/sales' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const nav = user?.role === 'admin' ? adminNav : vendorNav;

  return (
    <nav className="bg-brand-700 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide">
            <span className="font-bold text-brand-200 mr-3 whitespace-nowrap">✨ Tiendita</span>
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`px-3 py-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
                  location.pathname === item.to
                    ? 'bg-brand-900 text-white'
                    : 'text-brand-100 hover:bg-brand-600'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-3 ml-4 shrink-0">
            <span className="text-sm text-brand-200 hidden sm:block">
              {user?.name} <span className="badge bg-brand-500 text-white ml-1">{user?.role}</span>
            </span>
            <button onClick={logout} className="text-sm text-brand-200 hover:text-white transition-colors">
              Salir
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
