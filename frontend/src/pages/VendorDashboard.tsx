import React, { useEffect, useMemo, useState } from 'react';
import Layout from '../components/Layout';
import SpinWheel from '../components/SpinWheel';
import { useAuth } from '../contexts/AuthContext';
import { getProducts } from '../api/products.api';
import { getClients, createClient } from '../api/clients.api';
import { createSale, getSales } from '../api/sales.api';
import { spinPrize } from '../api/prizes.api';
import { Product, Client, Sale } from '../types';
import { useLocation, useNavigate } from 'react-router-dom';

interface CartItem {
  product: Product;
  quantity: number;
}

export default function VendorDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [tab, setTab] = useState<'sale' | 'clients' | 'sales'>('sale');
  const [products, setProducts] = useState<Product[]>([]);
  const [clients, setClients]   = useState<Client[]>([]);
  const [sales, setSales]       = useState<Sale[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const [clientId, setClientId] = useState<number | ''>('');
  const [cart, setCart]         = useState<CartItem[]>([]);

  // new client form
  const [newClientName, setNewClientName] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');

  // spin state
  const [showWheel, setShowWheel] = useState(false);
  const [lastSaleClientId, setLastSaleClientId] = useState<number | null>(null);
  const [lastSaleVendorId, setLastSaleVendorId] = useState<number | null>(null);

  async function loadAll() {
    setLoading(true);
    setError('');
    try {
      const [p, c, s] = await Promise.all([getProducts(true), getClients(), getSales()]);
      setProducts(p.filter((x) => x.stock > 0));
      setClients(c);
      setSales(s);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (location.pathname === '/vendor/clients') setTab('clients');
    else if (location.pathname === '/vendor/sales') setTab('sales');
    else setTab('sale');
  }, [location.pathname]);

  const total = useMemo(
    () => cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0),
    [cart]
  );

  function addProduct(p: Product) {
    setCart((prev) => {
      const found = prev.find((i) => i.product.id === p.id);
      if (found) {
        if (found.quantity >= p.stock) return prev;
        return prev.map((i) => i.product.id === p.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { product: p, quantity: 1 }];
    });
  }

  function updateQty(productId: number, qty: number) {
    setCart((prev) => {
      if (qty <= 0) return prev.filter((i) => i.product.id !== productId);
      return prev.map((i) => {
        if (i.product.id !== productId) return i;
        const max = i.product.stock;
        return { ...i, quantity: Math.min(qty, max) };
      });
    });
  }

  function removeFromCart(productId: number) {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  }

  async function handleCreateClient(e: React.FormEvent) {
    e.preventDefault();
    if (!newClientName.trim()) return;
    try {
      const c = await createClient({ name: newClientName.trim(), phone: newClientPhone.trim() || undefined });
      setClients((prev) => [...prev, c].sort((a, b) => a.name.localeCompare(b.name)));
      setNewClientName('');
      setNewClientPhone('');
      setClientId(c.id);
      setTab('sale');
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function handleRegisterSale() {
    if (!user) return;
    if (!cart.length) {
      setError('Agrega al menos 1 producto');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const result = await createSale({
        vendor_id: user.id,
        client_id: clientId || undefined,
        items: cart.map((i) => ({
          product_id: i.product.id,
          quantity: i.quantity,
          unit_price: i.product.price,
        })),
      });

      const usedClientId = clientId || null;
      setCart([]);
      await loadAll();

      alert(`Venta registrada. Total: $${result.total.toFixed(2)}. +${result.newPoints} puntos.`);

      if (result.prizeTrigger && usedClientId) {
        setLastSaleClientId(usedClientId);
        setLastSaleVendorId(user.id);
        setShowWheel(true);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function handleWheelResult(product: Product) {
    if (!lastSaleClientId || !lastSaleVendorId) return;
    try {
      const result = await spinPrize({
        client_id: lastSaleClientId,
        vendor_id: lastSaleVendorId,
        product_id: product.id,
      });
      alert(`Premio confirmado: ${result.productName}`);
      setShowWheel(false);
      await loadAll();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h1 className="text-2xl font-bold">Panel Vendedor</h1>
          <div className="flex gap-2">
            <button className={tab === 'sale' ? 'btn-primary' : 'btn-secondary'} onClick={() => { setTab('sale'); navigate('/vendor'); }}>Nueva venta</button>
            <button className={tab === 'clients' ? 'btn-primary' : 'btn-secondary'} onClick={() => { setTab('clients'); navigate('/vendor/clients'); }}>Clientes</button>
            <button className={tab === 'sales' ? 'btn-primary' : 'btn-secondary'} onClick={() => { setTab('sales'); navigate('/vendor/sales'); }}>Historial</button>
          </div>
        </div>

        {error && <div className="card border-red-200 bg-red-50 text-red-700">{error}</div>}

        {tab === 'sale' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="card lg:col-span-2">
              <h2 className="text-lg font-semibold mb-3">Productos disponibles</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                {products.map((p) => (
                  <button
                    key={p.id}
                    className="text-left border rounded-xl p-3 hover:border-brand-400 hover:bg-brand-50 transition"
                    onClick={() => addProduct(p)}
                  >
                    {p.image_url && (
                      <img src={p.image_url} alt={p.name} className="w-full h-28 object-cover rounded-lg mb-2" />
                    )}
                    <p className="font-semibold">{p.name}</p>
                    <p className="text-sm text-gray-500">Stock: {p.stock}</p>
                    <p className="text-brand-700 font-bold">${Number(p.price).toFixed(2)}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="card space-y-3">
              <h2 className="text-lg font-semibold">Carrito</h2>

              <label className="block text-sm font-medium">Cliente (opcional)</label>
              <select
                className="input"
                value={clientId}
                onChange={(e) => setClientId(e.target.value ? Number(e.target.value) : '')}
              >
                <option value="">Sin cliente</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.points} pts)</option>
                ))}
              </select>

              <div className="max-h-72 overflow-auto space-y-2">
                {cart.length === 0 && <p className="text-sm text-gray-500">Sin productos</p>}
                {cart.map((item) => (
                  <div key={item.product.id} className="border rounded-lg p-2">
                    <p className="font-medium text-sm">{item.product.name}</p>
                    <p className="text-xs text-gray-500">${item.product.price.toFixed(2)} c/u</p>
                    <div className="flex items-center gap-2 mt-2">
                      <input
                        type="number"
                        min={1}
                        max={item.product.stock}
                        value={item.quantity}
                        onChange={(e) => updateQty(item.product.id, Number(e.target.value))}
                        className="input w-20"
                      />
                      <button className="btn-danger" onClick={() => removeFromCart(item.product.id)}>Quitar</button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>

              <button className="btn-primary w-full" onClick={handleRegisterSale} disabled={loading}>
                {loading ? 'Registrando...' : 'Registrar venta'}
              </button>

              <p className="text-xs text-gray-500">
                Regla de puntos: por cada $0.25 se suma 1 punto.
              </p>
            </div>
          </div>
        )}

        {tab === 'clients' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <form onSubmit={handleCreateClient} className="card space-y-3 lg:col-span-1">
              <h2 className="text-lg font-semibold">Nuevo cliente</h2>
              <input className="input" placeholder="Nombre" value={newClientName} onChange={(e) => setNewClientName(e.target.value)} />
              <input className="input" placeholder="Teléfono (opcional)" value={newClientPhone} onChange={(e) => setNewClientPhone(e.target.value)} />
              <button className="btn-primary w-full" type="submit">Guardar cliente</button>
            </form>

            <div className="card lg:col-span-2 overflow-x-auto">
              <h2 className="text-lg font-semibold mb-3">Clientes</h2>
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b">
                    <th className="py-2 pr-3">Nombre</th>
                    <th className="py-2 pr-3">Teléfono</th>
                    <th className="py-2 pr-3">Puntos</th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map((c) => (
                    <tr key={c.id} className="border-b last:border-b-0">
                      <td className="py-2 pr-3">{c.name}</td>
                      <td className="py-2 pr-3">{c.phone || '-'}</td>
                      <td className="py-2 pr-3">{c.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'sales' && (
          <div className="card overflow-x-auto">
            <h2 className="text-lg font-semibold mb-3">Historial de ventas</h2>
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="py-2 pr-3">Fecha</th>
                  <th className="py-2 pr-3">Cliente</th>
                  <th className="py-2 pr-3">Vendedor</th>
                  <th className="py-2 pr-3">Total</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((s) => (
                  <tr key={s.id} className="border-b last:border-b-0">
                    <td className="py-2 pr-3">{new Date(s.created_at).toLocaleString()}</td>
                    <td className="py-2 pr-3">{s.client_name || '-'}</td>
                    <td className="py-2 pr-3">{s.vendor_name}</td>
                    <td className="py-2 pr-3">${Number(s.total).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showWheel && (
        <SpinWheel
          products={products}
          onResult={handleWheelResult}
          onClose={() => setShowWheel(false)}
        />
      )}
    </Layout>
  );
}
