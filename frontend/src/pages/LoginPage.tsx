import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function LoginPage() {
  const { profiles, loadingProfiles, fetchProfiles, login } = useAuth();
  const [selectedUserId, setSelectedUserId] = useState<number | ''>('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfiles().catch((e) => setError((e as Error).message));
  }, [fetchProfiles]);

  const selected = useMemo(
    () => profiles.find((p) => p.id === selectedUserId),
    [profiles, selectedUserId]
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedUserId) {
      setError('Selecciona un usuario');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await login(selectedUserId);
      navigate(selected?.role === 'admin' ? '/admin' : '/vendor', { replace: true });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-900 via-brand-700 to-brand-500 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-7">
        <h1 className="text-3xl font-extrabold text-brand-700">Tiendita Mágica</h1>
        <p className="text-sm text-gray-500 mt-1 mb-6">Ingreso rápido por perfil</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Usuario</label>
            <select
              className="input"
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value ? Number(e.target.value) : '')}
              disabled={loadingProfiles || loading}
            >
              <option value="">Seleccionar perfil...</option>
              {profiles.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role})
                </option>
              ))}
            </select>
          </div>

          {selected && (
            <div className="rounded-xl bg-brand-50 p-3 border border-brand-100 text-sm">
              Rol detectado: <strong>{selected.role}</strong>
            </div>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button type="submit" className="btn-primary w-full" disabled={loading || loadingProfiles}>
            {loading ? 'Ingresando...' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  );
}
