'use client';

import { useEffect, useState } from 'react';
import {
  UserGroupIcon, PlusIcon, XMarkIcon,
  CheckCircleIcon, XCircleIcon, PencilSquareIcon,
} from '@heroicons/react/24/outline';
import { apiFetch } from '../../../../lib/api';
import { useAuth } from '../../../context/AuthContext';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'MANAGER' | 'VIEWER';
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
}

const ROLE_META = {
  ADMIN:   { label: 'Admin',   color: 'bg-indigo-100 text-indigo-700',  desc: 'Accesso totale, gestione utenti e integrazioni' },
  MANAGER: { label: 'Manager', color: 'bg-amber-100 text-amber-700',    desc: 'Gestisce proprietà e prenotazioni, no utenti' },
  VIEWER:  { label: 'Viewer',  color: 'bg-slate-100 text-slate-600',    desc: 'Solo lettura, ideale per proprietari di immobili' },
};

const defaultForm = { email: '', firstName: '', lastName: '', role: 'MANAGER' as User['role'], password: '' };

export default function UsersPage() {
  const { isAdmin, user: me } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) { router.replace('/dashboard'); return; }
    apiFetch<User[]>('/users').then(setUsers).finally(() => setLoading(false));
  }, [isAdmin]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await apiFetch<User>('/users', { method: 'POST', body: JSON.stringify(form) });
      setUsers(prev => [...prev, user]);
      setShowModal(false);
      setForm(defaultForm);
    } catch (err: any) { alert(err.message); }
    finally { setSubmitting(false); }
  };

  const handleRoleChange = async (id: string, role: User['role']) => {
    const updated = await apiFetch<User>(`/users/${id}`, { method: 'PATCH', body: JSON.stringify({ role }) });
    setUsers(prev => prev.map(u => u.id === id ? updated : u));
    setEditId(null);
  };

  const handleToggleActive = async (user: User) => {
    const label = user.isActive ? 'Disattivare' : 'Riattivare';
    if (!confirm(`${label} l'account di ${user.firstName} ${user.lastName}?`)) return;
    const updated = await apiFetch<User>(`/users/${user.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive: !user.isActive }),
    });
    setUsers(prev => prev.map(u => u.id === user.id ? updated : u));
  };

  if (loading) return (
    <div className="flex h-full items-center justify-center">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
    </div>
  );

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gestione utenti</h1>
          <p className="mt-1 text-sm text-slate-500">Crea e gestisci gli accessi al gestionale</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
        >
          <PlusIcon className="h-4 w-4" />
          Nuovo utente
        </button>
      </div>

      {/* Role legend */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {Object.entries(ROLE_META).map(([role, m]) => (
          <div key={role} className="rounded-xl border border-slate-100 bg-white p-4">
            <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${m.color}`}>{m.label}</span>
            <p className="mt-2 text-xs text-slate-500 leading-relaxed">{m.desc}</p>
          </div>
        ))}
      </div>

      {/* Users table */}
      <div className="rounded-2xl border border-slate-100 bg-white overflow-hidden shadow-sm">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Utente</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Ruolo</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Ultimo accesso</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Stato</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {users.map(u => (
              <tr key={u.id} className={`transition-colors ${!u.isActive ? 'opacity-50' : 'hover:bg-slate-50/50'}`}>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700 shrink-0">
                      {u.firstName[0]}{u.lastName[0]}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {u.firstName} {u.lastName}
                        {u.id === me?.userId && <span className="ml-1.5 text-xs text-slate-400">(tu)</span>}
                      </p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4">
                  {editId === u.id ? (
                    <select
                      defaultValue={u.role}
                      autoFocus
                      onChange={e => handleRoleChange(u.id, e.target.value as User['role'])}
                      onBlur={() => setEditId(null)}
                      className="rounded-lg border border-indigo-300 px-2 py-1 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {Object.keys(ROLE_META).map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  ) : (
                    <button
                      onClick={() => u.id !== me?.userId && setEditId(u.id)}
                      disabled={u.id === me?.userId}
                      className="group flex items-center gap-1"
                      title={u.id === me?.userId ? 'Non puoi modificare il tuo ruolo' : 'Clicca per cambiare'}
                    >
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${ROLE_META[u.role].color}`}>
                        {ROLE_META[u.role].label}
                      </span>
                      {u.id !== me?.userId && (
                        <PencilSquareIcon className="h-3 w-3 text-slate-300 group-hover:text-slate-500 transition-colors" />
                      )}
                    </button>
                  )}
                </td>
                <td className="px-5 py-4 text-xs text-slate-500">
                  {u.lastLoginAt
                    ? new Date(u.lastLoginAt).toLocaleDateString('it-IT', { day: '2-digit', month: 'short', year: 'numeric' })
                    : 'Mai'}
                </td>
                <td className="px-5 py-4">
                  {u.isActive
                    ? <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600"><CheckCircleIcon className="h-3.5 w-3.5" />Attivo</span>
                    : <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400"><XCircleIcon className="h-3.5 w-3.5" />Disattivo</span>
                  }
                </td>
                <td className="px-5 py-4 text-right">
                  {u.id !== me?.userId && (
                    <button
                      onClick={() => handleToggleActive(u)}
                      className={`text-xs font-medium transition-colors ${u.isActive ? 'text-slate-400 hover:text-rose-500' : 'text-slate-400 hover:text-emerald-600'}`}
                    >
                      {u.isActive ? 'Disattiva' : 'Riattiva'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <UserGroupIcon className="h-10 w-10 text-slate-300 mb-3" />
            <p className="text-sm text-slate-500">Nessun utente trovato</p>
          </div>
        )}
      </div>

      {/* Modal nuovo utente */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="text-lg font-semibold text-slate-900">Crea nuovo utente</h2>
              <button onClick={() => { setShowModal(false); setForm(defaultForm); }} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors">
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {[{ k: 'firstName', l: 'Nome' }, { k: 'lastName', l: 'Cognome' }].map(({ k, l }) => (
                  <div key={k}>
                    <label className="block text-xs font-medium text-slate-700 mb-1">{l} *</label>
                    <input
                      value={(form as any)[k]}
                      onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}
                      required
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Email *</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  required
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Password temporanea *</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  required
                  minLength={8}
                  placeholder="Minimo 8 caratteri"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-2">Ruolo *</label>
                <div className="space-y-2">
                  {(Object.entries(ROLE_META) as [User['role'], typeof ROLE_META[keyof typeof ROLE_META]][]).map(([r, m]) => (
                    <label key={r} className={`flex items-start gap-3 rounded-xl border p-3 cursor-pointer transition-all ${form.role === r ? 'border-indigo-300 bg-indigo-50' : 'border-slate-200 hover:border-slate-300'}`}>
                      <input type="radio" name="role" value={r} checked={form.role === r} onChange={() => setForm(f => ({ ...f, role: r }))} className="mt-0.5 accent-indigo-600" />
                      <div>
                        <span className={`text-xs font-semibold rounded-full px-2 py-0.5 ${m.color}`}>{m.label}</span>
                        <p className="text-xs text-slate-500 mt-1">{m.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowModal(false); setForm(defaultForm); }} className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">Annulla</button>
                <button type="submit" disabled={submitting} className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40 transition-colors flex items-center justify-center">
                  {submitting ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" /> : 'Crea utente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
