'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PlusIcon, PencilSquareIcon, TrashIcon, BuildingOffice2Icon, MapPinIcon, UserGroupIcon, MoonIcon } from '@heroicons/react/24/outline';
import { apiFetch } from '../../../../lib/api';

interface Property {
  id: string;
  internalName: string;
  city: string;
  basePrice: number;
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  isActive: boolean;
}

const defaultForm = { internalName: '', city: '', basePrice: '', maxGuests: '2', bedrooms: '1', bathrooms: '1' };

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);

  const fetch = async () => {
    try {
      const data = await apiFetch<Property[]>('/properties');
      setProperties(data ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const openCreate = () => { setEditingId(null); setForm(defaultForm); setShowModal(true); };
  const openEdit = (p: Property) => {
    setEditingId(p.id);
    setForm({ internalName: p.internalName, city: p.city, basePrice: String(p.basePrice), maxGuests: String(p.maxGuests), bedrooms: String(p.bedrooms), bathrooms: String(p.bathrooms) });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const payload = { internalName: form.internalName.trim(), city: form.city.trim(), basePrice: parseFloat(form.basePrice), maxGuests: parseInt(form.maxGuests), bedrooms: parseInt(form.bedrooms), bathrooms: parseInt(form.bathrooms) };
    try {
      await apiFetch(editingId ? `/properties/${editingId}` : '/properties', { method: editingId ? 'PUT' : 'POST', body: JSON.stringify(payload) });
      setShowModal(false);
      fetch();
    } catch (err: any) { alert(err.message); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Eliminare questa proprieta?')) return;
    await apiFetch(`/properties/${id}`, { method: 'DELETE' });
    fetch();
  };

  if (loading) {
    return <div className="flex h-full items-center justify-center"><div className="h-7 w-7 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" /></div>;
  }

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Proprieta</h1>
          <p className="mt-1 text-sm text-slate-500">{properties.length} immobil{properties.length === 1 ? 'e' : 'i'} in portafoglio</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors">
          <PlusIcon className="h-4 w-4" />
          Nuova proprieta
        </button>
      </div>

      {properties.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white py-20 text-center">
          <BuildingOffice2Icon className="h-12 w-12 text-slate-300 mb-3" />
          <p className="text-base font-medium text-slate-900">Nessuna proprieta</p>
          <p className="text-sm text-slate-500 mt-1">Inizia aggiungendo il tuo primo immobile</p>
          <button onClick={openCreate} className="mt-4 flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors">
            <PlusIcon className="h-4 w-4" />
            Aggiungi proprieta
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {properties.map((p) => (
            <div key={p.id} className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all duration-150">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50">
                    <BuildingOffice2Icon className="h-5 w-5 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 leading-tight">{p.internalName}</h3>
                    <div className="flex items-center gap-1 mt-0.5">
                      <MapPinIcon className="h-3 w-3 text-slate-400" />
                      <span className="text-xs text-slate-500">{p.city}</span>
                    </div>
                  </div>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${p.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                  {p.isActive ? 'Attiva' : 'Inattiva'}
                </span>
              </div>

              <div className="flex items-center gap-4 mb-4 py-3 border-y border-slate-100">
                <div className="flex items-center gap-1.5">
                  <UserGroupIcon className="h-3.5 w-3.5 text-slate-400" />
                  <span className="text-xs text-slate-600">{p.maxGuests} ospiti</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MoonIcon className="h-3.5 w-3.5 text-slate-400" />
                  <span className="text-xs text-slate-600">{p.bedrooms} camere</span>
                </div>
                <div className="ml-auto">
                  <span className="text-base font-bold text-slate-900">{p.basePrice.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' })}</span>
                  <span className="text-xs text-slate-400">/notte</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <Link href={`/dashboard/properties/${p.id}`} className="text-xs font-medium text-indigo-600 hover:text-indigo-700">
                  Dettaglio
                </Link>
                <div className="flex items-center gap-1">
                  <button onClick={() => openEdit(p)} className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors" title="Modifica">
                    <PencilSquareIcon className="h-4 w-4" />
                  </button>
                  <button onClick={() => handleDelete(p.id)} className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors" title="Elimina">
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="border-b border-slate-100 px-6 py-4">
              <h2 className="text-lg font-semibold text-slate-900">{editingId ? 'Modifica proprieta' : 'Nuova proprieta'}</h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-3">
              {[
                { name: 'internalName', label: 'Nome interno', placeholder: 'Es. Casa al mare Rimini', type: 'text', required: true },
                { name: 'city', label: 'Citta', placeholder: 'Es. Rimini', type: 'text', required: true },
                { name: 'basePrice', label: 'Prezzo base / notte (EUR)', placeholder: '150', type: 'number', required: true },
                { name: 'maxGuests', label: 'Ospiti massimi', placeholder: '4', type: 'number', required: false },
                { name: 'bedrooms', label: 'Camere da letto', placeholder: '2', type: 'number', required: false },
                { name: 'bathrooms', label: 'Bagni', placeholder: '1', type: 'number', required: false },
              ].map((f) => (
                <div key={f.name}>
                  <label className="block text-xs font-medium text-slate-700 mb-1">{f.label}</label>
                  <input
                    name={f.name}
                    type={f.type}
                    step={f.name === 'basePrice' ? '0.01' : undefined}
                    placeholder={f.placeholder}
                    value={(form as any)[f.name]}
                    onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                    required={f.required}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  />
                </div>
              ))}
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                  Annulla
                </button>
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
