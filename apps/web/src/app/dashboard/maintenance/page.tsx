'use client';

import { useEffect, useState } from 'react';
import { PlusIcon, WrenchScrewdriverIcon, PhoneIcon, BuildingOffice2Icon, TrashIcon, PencilSquareIcon } from '@heroicons/react/24/outline';
import { apiFetch } from '../../../../lib/api';

interface Property { id: string; internalName: string; }
interface Contact {
  id: string; name: string; phone: string; email?: string;
  category: string; notes?: string; isPreferred: boolean;
  property: { internalName: string };
}

const CATEGORY_LABEL: Record<string, string> = {
  idraulico: 'Idraulico', elettricista: 'Elettricista', pulizie: 'Pulizie',
  giardiniere: 'Giardiniere', generico: 'Generico',
};
const CATEGORY_COLOR: Record<string, string> = {
  idraulico: 'bg-blue-100 text-blue-700', elettricista: 'bg-yellow-100 text-yellow-700',
  pulizie: 'bg-emerald-100 text-emerald-700', giardiniere: 'bg-green-100 text-green-700',
  generico: 'bg-slate-100 text-slate-600',
};

const defaultForm = { propertyId: '', name: '', phone: '', email: '', category: 'generico', notes: '', isPreferred: false };

export default function MaintenancePage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState('');

  const load = async () => {
    try {
      const props = await apiFetch<Property[]>('/properties');
      setProperties(props ?? []);
      if (props?.length) {
        const prop = selectedProperty || props[0].id;
        const c = await apiFetch<Contact[]>(`/maintenance/${prop}`);
        setContacts(c ?? []);
        if (!selectedProperty) setSelectedProperty(prop);
      }
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const loadContacts = async (propId: string) => {
    setSelectedProperty(propId);
    const c = await apiFetch<Contact[]>(`/maintenance/${propId}`);
    setContacts(c ?? []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch('/maintenance', {
        method: 'POST',
        body: JSON.stringify({
          propertyId: form.propertyId || selectedProperty,
          name: form.name.trim(), phone: form.phone.trim(),
          email: form.email || undefined, category: form.category,
          notes: form.notes || undefined, isPreferred: form.isPreferred,
        }),
      });
      setShowModal(false);
      setForm(defaultForm);
      if (selectedProperty) loadContacts(selectedProperty);
    } catch (err: any) { alert(err.message); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Eliminare questo contatto?')) return;
    await apiFetch(`/maintenance/${id}`, { method: 'DELETE' });
    if (selectedProperty) loadContacts(selectedProperty);
  };

  if (loading) return <div className="flex h-full items-center justify-center"><div className="h-7 w-7 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" /></div>;

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manutenzione</h1>
          <p className="mt-1 text-sm text-slate-500">Rubrica contatti per interventi e manutenzioni</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors">
          <PlusIcon className="h-4 w-4" />
          Nuovo contatto
        </button>
      </div>

      {/* Property selector */}
      {properties.length > 1 && (
        <div className="mb-6 flex gap-2 flex-wrap">
          {properties.map((p) => (
            <button
              key={p.id}
              onClick={() => loadContacts(p.id)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                selectedProperty === p.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border border-slate-300 text-slate-700 hover:border-indigo-300'
              }`}
            >
              {p.internalName}
            </button>
          ))}
        </div>
      )}

      {contacts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white py-20 text-center">
          <WrenchScrewdriverIcon className="h-12 w-12 text-slate-300 mb-3" />
          <p className="text-base font-medium text-slate-900">Nessun contatto</p>
          <p className="text-sm text-slate-500 mt-1">Aggiungi idraulici, elettricisti, addetti alle pulizie...</p>
          <button onClick={() => setShowModal(true)} className="mt-4 flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors">
            <PlusIcon className="h-4 w-4" />
            Aggiungi contatto
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {contacts.map((c) => (
            <div key={c.id} className={`rounded-xl border bg-white p-5 shadow-sm hover:shadow-md transition-all duration-150 ${c.isPreferred ? 'border-indigo-200 ring-1 ring-indigo-100' : 'border-slate-200'}`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">{c.name}</h3>
                    {c.isPreferred && <span className="rounded-full bg-indigo-100 px-1.5 py-0.5 text-xs font-medium text-indigo-700">Preferito</span>}
                  </div>
                  <span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${CATEGORY_COLOR[c.category] ?? 'bg-slate-100 text-slate-600'}`}>
                    {CATEGORY_LABEL[c.category] ?? c.category}
                  </span>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => handleDelete(c.id)} className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors">
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <PhoneIcon className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                  <a href={`tel:${c.phone}`} className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">{c.phone}</a>
                </div>
                {c.email && (
                  <div className="flex items-center gap-2">
                    <span className="h-3.5 w-3.5 text-slate-400 flex-shrink-0 text-xs">@</span>
                    <a href={`mailto:${c.email}`} className="text-xs text-slate-600 hover:text-indigo-600 truncate">{c.email}</a>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <BuildingOffice2Icon className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                  <span className="text-xs text-slate-500">{c.property?.internalName}</span>
                </div>
              </div>

              {c.notes && (
                <div className="mt-3 rounded-lg bg-slate-50 border border-slate-100 px-3 py-2">
                  <p className="text-xs text-slate-600 leading-relaxed">{c.notes}</p>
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
              <h2 className="text-lg font-semibold text-slate-900">Nuovo contatto manutenzione</h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Proprieta *</label>
                <select value={form.propertyId || selectedProperty} onChange={(e) => setForm({ ...form, propertyId: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20">
                  {properties.map((p) => <option key={p.id} value={p.id}>{p.internalName}</option>)}
                </select>
              </div>
              {[
                { k: 'name', l: 'Nome *', t: 'text', r: true },
                { k: 'phone', l: 'Telefono *', t: 'tel', r: true },
                { k: 'email', l: 'Email', t: 'email', r: false },
              ].map(({ k, l, t, r }) => (
                <div key={k}>
                  <label className="block text-xs font-medium text-slate-700 mb-1">{l}</label>
                  <input type={t} value={(form as any)[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} required={r} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20" />
                </div>
              ))}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Categoria</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20">
                  {Object.entries(CATEGORY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Note</label>
                <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 resize-none" />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isPreferred} onChange={(e) => setForm({ ...form, isPreferred: e.target.checked })} className="rounded border-slate-300 text-indigo-600" />
                <span className="text-sm text-slate-700">Contatto preferito</span>
              </label>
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
