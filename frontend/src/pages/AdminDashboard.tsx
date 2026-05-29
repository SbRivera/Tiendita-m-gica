import React, { useEffect, useMemo, useState } from 'react';
import Layout from '../components/Layout';
import { getUsers, createUser, updateUser, deleteUser } from '../api/users.api';
import { getProducts, createProduct, updateProduct, deleteProduct, getCategories, createCategory } from '../api/products.api';
import { getSales } from '../api/sales.api';
import { getPrizes } from '../api/prizes.api';
import { User, Product, Category, Sale, PrizeHistory } from '../types';
import { useLocation, useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'overview' | 'vendors' | 'products' | 'inventory' | 'prizes'>('overview');

  const [users, setUsers]             = useState<User[]>([]);
  const [products, setProducts]       = useState<Product[]>([]);
  const [categories, setCategories]   = useState<Category[]>([]);
  const [sales, setSales]             = useState<Sale[]>([]);
  const [prizes, setPrizes]           = useState<PrizeHistory[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  // Vendor form
  const [vendorName, setVendorName] = useState('');

  // Category form
  const [newCategory, setNewCategory] = useState('');

  // Product form
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    category_id: 1,
    price: '',
    stock: '',
    is_active: true,
  });
  const [productImage, setProductImage] = useState<File | null>(null);

  async function loadAll() {
    setLoading(true);
    setError('');
    try {
      const [u, p, c, s, pr] = await Promise.all([
        getUsers(),
        getProducts(),
        getCategories(),
        getSales(),
        getPrizes(),
      ]);
      setUsers(u);
      setProducts(p);
      setCategories(c);
      setSales(s);
      setPrizes(pr);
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
    if (location.pathname === '/admin/vendors') setTab('vendors');
    else if (location.pathname === '/admin/products') setTab('products');
    else if (location.pathname === '/admin/inventory') setTab('inventory');
    else if (location.pathname === '/admin/prizes') setTab('prizes');
    else setTab('overview');
  }, [location.pathname]);

  const vendors = useMemo(() => users.filter((u) => u.role === 'vendor'), [users]);
  const totalInventoryValue = useMemo(
    () => products.reduce((acc, p) => acc + p.price * p.stock, 0),
    [products]
  );

  async function handleCreateVendor(e: React.FormEvent) {
    e.preventDefault();
    if (!vendorName.trim()) return;
    try {
      await createUser({ name: vendorName.trim(), role: 'vendor' });
      setVendorName('');
      await loadAll();
    } catch (e) { setError((e as Error).message); }
  }

  async function handleToggleVendor(vendor: User) {
    try {
      await updateUser(vendor.id, { is_active: vendor.is_active ? 0 : 1 } as any);
      await loadAll();
    } catch (e) { setError((e as Error).message); }
  }

  async function handleDeleteVendor(vendor: User) {
    if (!confirm(`¿Desactivar vendedor ${vendor.name}?`)) return;
    try {
      await deleteUser(vendor.id);
      await loadAll();
    } catch (e) { setError((e as Error).message); }
  }

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCategory.trim()) return;
    try {
      await createCategory(newCategory.trim());
      setNewCategory('');
      await loadAll();
    } catch (e) { setError((e as Error).message); }
  }

  function buildProductFormData(): FormData {
    const fd = new FormData();
    fd.append('name', productForm.name);
    fd.append('description', productForm.description);
    fd.append('category_id', String(productForm.category_id));
    fd.append('price', productForm.price);
    fd.append('stock', productForm.stock);
    fd.append('is_active', productForm.is_active ? '1' : '0');
    if (productImage) fd.append('image', productImage);
    return fd;
  }

  function resetProductForm() {
    setEditingProductId(null);
    setProductForm({ name: '', description: '', category_id: categories[0]?.id || 1, price: '', stock: '', is_active: true });
    setProductImage(null);
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!productForm.name.trim() || !productForm.price) {
      setError('Nombre y precio son requeridos');
      return;
    }
    try {
      const fd = buildProductFormData();
      if (editingProductId) {
        await updateProduct(editingProductId, fd);
      } else {
        await createProduct(fd);
      }
      resetProductForm();
      await loadAll();
    } catch (e) { setError((e as Error).message); }
  }

  function handleEditProduct(p: Product) {
    setTab('products');
    setEditingProductId(p.id);
    setProductForm({
      name: p.name,
      description: p.description || '',
      category_id: p.category_id,
      price: String(p.price),
      stock: String(p.stock),
      is_active: !!p.is_active,
    });
    setProductImage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleDeleteProduct(p: Product) {
    if (!confirm(`¿Desactivar producto ${p.name}?`)) return;
    try {
      await deleteProduct(p.id);
      await loadAll();
    } catch (e) { setError((e as Error).message); }
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h1 className="text-2xl font-bold">Panel Admin</h1>
          <div className="flex flex-wrap gap-2">
            {[
              ['overview', 'Resumen'],
              ['vendors', 'Vendedores'],
              ['products', 'Productos'],
              ['inventory', 'Inventario'],
              ['prizes', 'Premios'],
            ].map(([key, label]) => (
              <button
                key={key}
                className={tab === key ? 'btn-primary' : 'btn-secondary'}
                onClick={() => {
                  const k = key as 'overview' | 'vendors' | 'products' | 'inventory' | 'prizes';
                  setTab(k);
                  navigate(k === 'overview' ? '/admin' : `/admin/${k}`);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="card border-red-200 bg-red-50 text-red-700">{error}</div>
        )}

        {loading && <div className="card">Cargando datos...</div>}

        {!loading && tab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card"><p className="text-sm text-gray-500">Vendedores</p><p className="text-3xl font-bold">{vendors.length}</p></div>
            <div className="card"><p className="text-sm text-gray-500">Productos</p><p className="text-3xl font-bold">{products.length}</p></div>
            <div className="card"><p className="text-sm text-gray-500">Ventas</p><p className="text-3xl font-bold">{sales.length}</p></div>
            <div className="card"><p className="text-sm text-gray-500">Valor inventario</p><p className="text-3xl font-bold">${totalInventoryValue.toFixed(2)}</p></div>
          </div>
        )}

        {!loading && tab === 'vendors' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <form onSubmit={handleCreateVendor} className="card space-y-3 lg:col-span-1">
              <h2 className="text-lg font-semibold">Nuevo vendedor</h2>
              <input
                className="input"
                placeholder="Nombre"
                value={vendorName}
                onChange={(e) => setVendorName(e.target.value)}
              />
              <button className="btn-primary w-full" type="submit">Crear vendedor</button>
            </form>

            <div className="card lg:col-span-2 overflow-x-auto">
              <h2 className="text-lg font-semibold mb-3">Lista de vendedores</h2>
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b">
                    <th className="py-2 pr-3">Nombre</th>
                    <th className="py-2 pr-3">Estado</th>
                    <th className="py-2 pr-3">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {vendors.map((v) => (
                    <tr key={v.id} className="border-b last:border-b-0">
                      <td className="py-2 pr-3">{v.name}</td>
                      <td className="py-2 pr-3">
                        <span className={`badge ${v.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
                          {v.is_active ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="py-2 pr-3 flex flex-wrap gap-2">
                        <button className="btn-secondary" onClick={() => handleToggleVendor(v)}>
                          {v.is_active ? 'Desactivar' : 'Activar'}
                        </button>
                        <button className="btn-danger" onClick={() => handleDeleteVendor(v)}>
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!loading && tab === 'products' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="card space-y-4 lg:col-span-1">
              <h2 className="text-lg font-semibold">
                {editingProductId ? 'Editar producto' : 'Nuevo producto'}
              </h2>

              <form onSubmit={handleCreateCategory} className="flex gap-2">
                <input
                  className="input"
                  placeholder="Nueva categoría"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                />
                <button className="btn-secondary" type="submit">+</button>
              </form>

              <form onSubmit={handleSaveProduct} className="space-y-3">
                <input
                  className="input"
                  placeholder="Nombre"
                  value={productForm.name}
                  onChange={(e) => setProductForm((f) => ({ ...f, name: e.target.value }))}
                />
                <textarea
                  className="input"
                  placeholder="Descripción"
                  value={productForm.description}
                  onChange={(e) => setProductForm((f) => ({ ...f, description: e.target.value }))}
                />
                <select
                  className="input"
                  value={productForm.category_id}
                  onChange={(e) => setProductForm((f) => ({ ...f, category_id: Number(e.target.value) }))}
                >
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="input"
                  placeholder="Precio"
                  value={productForm.price}
                  onChange={(e) => setProductForm((f) => ({ ...f, price: e.target.value }))}
                />
                <input
                  type="number"
                  min="0"
                  className="input"
                  placeholder="Stock"
                  value={productForm.stock}
                  onChange={(e) => setProductForm((f) => ({ ...f, stock: e.target.value }))}
                />
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={productForm.is_active}
                    onChange={(e) => setProductForm((f) => ({ ...f, is_active: e.target.checked }))}
                  />
                  Activo
                </label>
                <input
                  type="file"
                  accept="image/*"
                  className="input"
                  onChange={(e) => setProductImage(e.target.files?.[0] || null)}
                />

                <div className="flex gap-2">
                  <button className="btn-primary flex-1" type="submit">
                    {editingProductId ? 'Guardar' : 'Crear'}
                  </button>
                  {editingProductId && (
                    <button className="btn-secondary" type="button" onClick={resetProductForm}>
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="card lg:col-span-2 overflow-x-auto">
              <h2 className="text-lg font-semibold mb-3">Productos</h2>
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b">
                    <th className="py-2 pr-3">Producto</th>
                    <th className="py-2 pr-3">Categoría</th>
                    <th className="py-2 pr-3">Precio</th>
                    <th className="py-2 pr-3">Stock</th>
                    <th className="py-2 pr-3">Estado</th>
                    <th className="py-2 pr-3">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id} className="border-b last:border-b-0 align-top">
                      <td className="py-2 pr-3">
                        <div className="flex items-start gap-2">
                          {p.image_url && (
                            <img src={p.image_url} alt={p.name} className="w-12 h-12 object-cover rounded-md" />
                          )}
                          <div>
                            <p className="font-medium">{p.name}</p>
                            <p className="text-xs text-gray-500">{p.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2 pr-3">{p.category_name || '-'}</td>
                      <td className="py-2 pr-3">${Number(p.price).toFixed(2)}</td>
                      <td className="py-2 pr-3">{p.stock}</td>
                      <td className="py-2 pr-3">
                        <span className={`badge ${p.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
                          {p.is_active ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="py-2 pr-3 flex gap-2">
                        <button className="btn-secondary" onClick={() => handleEditProduct(p)}>Editar</button>
                        <button className="btn-danger" onClick={() => handleDeleteProduct(p)}>Eliminar</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!loading && tab === 'inventory' && (
          <div className="card overflow-x-auto">
            <h2 className="text-lg font-semibold mb-3">Inventario general</h2>
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="py-2 pr-3">Nombre</th>
                  <th className="py-2 pr-3">Stock</th>
                  <th className="py-2 pr-3">Precio</th>
                  <th className="py-2 pr-3">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-b last:border-b-0">
                    <td className="py-2 pr-3">{p.name}</td>
                    <td className="py-2 pr-3">{p.stock}</td>
                    <td className="py-2 pr-3">${Number(p.price).toFixed(2)}</td>
                    <td className="py-2 pr-3">${(p.stock * p.price).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-4 text-right font-semibold">
              Total inventario: ${totalInventoryValue.toFixed(2)}
            </div>
          </div>
        )}

        {!loading && tab === 'prizes' && (
          <div className="card overflow-x-auto">
            <h2 className="text-lg font-semibold mb-3">Historial de premios</h2>
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="py-2 pr-3">Fecha</th>
                  <th className="py-2 pr-3">Cliente</th>
                  <th className="py-2 pr-3">Vendedor</th>
                  <th className="py-2 pr-3">Premio</th>
                  <th className="py-2 pr-3">Puntos usados</th>
                </tr>
              </thead>
              <tbody>
                {prizes.map((p) => (
                  <tr key={p.id} className="border-b last:border-b-0">
                    <td className="py-2 pr-3">{new Date(p.created_at).toLocaleString()}</td>
                    <td className="py-2 pr-3">{p.client_name}</td>
                    <td className="py-2 pr-3">{p.vendor_name}</td>
                    <td className="py-2 pr-3">{p.product_name}</td>
                    <td className="py-2 pr-3">{p.points_used}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
