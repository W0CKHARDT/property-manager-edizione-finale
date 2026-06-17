'use client';

import { useEffect, useState } from 'react';
import { PlusIcon, UsersIcon, PhoneIcon, EnvelopeIcon, PencilSquareIcon, TrashIcon, BuildingOffice2Icon } from '@heroicons/react/24/outline';
import { apiFetch } from '../../../../lib/api';

interface Owner {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  mobile?: string;
  notes?: string;
  properties: { id: string; internalName: string; city: string }[];
}

const defaultForm = { firstName: '', lastName: '', email: '', phone: '', mobile: '', notes: '' };

export default function OwnersPage() {
  const [owners, setOwners] = useState<Owner[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    try {
      const data = await apiFetch<Owner[]>('/owners');
      setOwners(data ?? []);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditingId(null); setForm(defaultForm); setShowModal(true); };
  const openEdit = (o: Owner) => {
    setEditingId(o.id);
    setForm({ firstName: o.firstName, lastName: o.lastName, email: o.email ?? '', phone: o.phone ?? '', mobile: o.mobile ?? '', notes: o.notes ?? '' });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const payload = { firstName: form.firstName.trim(), lastName: form.lastName.trim(), email: form.email || undefined, phone: form.phone || undefined, mobile: form.mobile || undefined, notes: form.notes || undefined };
    try {
      await apiFetch(editingId ? `/owners/${editingId}` : '/owners', { method: editingId ? 'PUT' : 'POST', body: JSON.stringify(payload) });
      setShowModal(false);
      load();
    } catch (err: any) { alert(err.message); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Eliminare questo proprietario?')) return;
    await apiFetch(`/owners/${id}`, { method: 'DELETE' });
    load();
  };

  if (loading) return <div className="flex h-full items-center justify-center"><div className="h-7 w-7 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" /></div>;

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Proprietari</h1>
          <p className="mt-1 text-sm text-slate-500">{owners.length} proprietari in rubrica</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors">
          <PlusIcon className="h-4 w-4" />
          Nuovo proprietario
        </button>
      </div>

      {owners.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white py-20 text-center">
          <UsersIcon className="h-12 w-12 text-slate-300 mb-3" />
          <p className="text-base font-medium text-slate-900">Nessun proprietario</p>
          <p className="text-sm text-slate-500 mt-1">Aggiungi i proprietari degli immobili in portafoglio</p>
          <button onClick={openCreate} className="mt-4 flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors">
            <PlusIcon className="h-4 w-4" />
            Aggiungi proprietario
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {owners.map((o) => (
            <div key={o.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all duration-150">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 font-semibold text-sm flex-shrink-0">
                    {o.firstName[0]}{o.lastName[0]}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{o.firstName} {o.lastName}</h3>
                    {o.properties.length > 0 && (
                      <p className="text-xs text-slate-400">{o.properties.length} immobil{o.properties.length === 1 ? 'e' : 'i'}</p>
                    )}
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(o)} className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors">
                    <PencilSquareIcon className="h-4 w-4" />
                  </button>
                  <button onClick={() => handleDelete(o.id)} className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors">
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 mb-4">
                {(o.phone || o.mobile) && (
                  <div className="flex items-center gap-2">
                    <PhoneIcon className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                    <span className="text-xs text-slate-600">{o.phone ?? o.mobile}</span>
                  </div>
                )}
                {o.email && (
                  <div className="flex items-center gap-2">
                    <EnvelopeIcon className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                    <span className="text-xs text-slate-600 truncate">{o.email}</span>
                  </div>
                )}
              </div>

              {o.properties.length > 0 && (
                <div className="border-t border-slate-100 pt-3">
                  <p className="text-xs font-medium text-slate-500 mb-1.5">Immobili collegati</p>
                  <div className="flex flex-wrap gap-1">
                    {o.properties.map((p) => (
                      <span key={p.id} className="flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                        <BuildingOffice2Icon className="h-3 w-3" />
                        {p.internalName}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {o.notes && (
                <div className="mt-3 rounded-lg bg-amber-50 border border-amber-100 px-3 py-2">
                  <p className="text-xs text-amber-800 leading-relaxed">{o.notes}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="border-b border-slate-100 px-6 py-4">
              <h2 className="text-lg font-semibold text-slate-900">{editingId ? 'Modifica proprietario' : 'Nuovo proprietario'}</h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                {[{ k: 'firstName', l: 'Nome *', r: true }, { k: 'lastName', l: 'Cognome *', r: true }].map(({ k, l, r }) => (
                  <div key={k}>
                    <label className="block text-xs font-medium text-slate-700 mb-1">{l}</label>
                    <input value={(form as any)[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} required={r} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20" />
                  </div>
                ))}
              </div>
              {[
                { k: 'email', l: 'Email', t: 'email' },
                { k: 'phone', l: 'Telefono fisso', t: 'tel' },
                { k: 'mobile', l: 'Cellulare', t: 'tel' },
              ].map(({ k, l, t }) => (
                <div key={k}>
                  <label className="block text-xs font-medium text-slate-700 mb-1">{l}</label>
                  <input type={t} value={(form as any)[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20" />
                </div>
              ))}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Note</label>
                <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} placeholder="Informazioni aggiuntive, accordi, note contabili..." className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 resize-none" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">Annulla</button>
                <button type="submit" disabled={submitting} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors">
                  {submitting ? 'Salvataggio...' : 'Salva'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
