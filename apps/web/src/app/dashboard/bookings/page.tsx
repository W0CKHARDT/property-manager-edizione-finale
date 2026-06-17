'use client';

import { useEffect, useState } from 'react';
import { PlusIcon, CalendarIcon } from '@heroicons/react/24/outline';
import { apiFetch } from '../../../../lib/api';

interface Property { id: string; internalName: string; }
interface Booking {
  id: string; guestName: string; guestEmail?: string; guestPhone?: string;
  checkInDate: string; checkOutDate: string; totalAmount: number; status: string;
  platform?: string; adults: number;
  property: { internalName: string };
}

const STATUS_STYLE: Record<string, string> = {
  CONFIRMED: 'bg-emerald-100 text-emerald-700',
  PENDING:   'bg-amber-100 text-amber-700',
  CANCELLED: 'bg-rose-100 text-rose-700',
  COMPLETED: 'bg-slate-100 text-slate-600',
  NO_SHOW:   'bg-red-100 text-red-700',
};

const PLATFORM_LABEL: Record<string, string> = {
  AIRBNB: 'Airbnb', VRBO: 'VRBO', BOOKING: 'Booking.com', DIRECT: 'Diretto',
};

const defaultForm = { propertyId: '', guestName: '', guestEmail: '', guestPhone: '', adults: '2', children: '0', infants: '0', checkInDate: '', checkOutDate: '', totalAmount: '', specialRequests: '' };

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');

  const loadData = async () => {
    const [b, p] = await Promise.all([apiFetch<Booking[]>('/bookings'), apiFetch<Property[]>('/properties')]);
    setBookings(b ?? []);
    setProperties(p ?? []);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          propertyId: form.propertyId, guestName: form.guestName, guestEmail: form.guestEmail || undefined,
          guestPhone: form.guestPhone || undefined, adults: parseInt(form.adults), children: parseInt(form.children),
          infants: parseInt(form.infants), checkInDate: form.checkInDate, checkOutDate: form.checkOutDate,
          totalAmount: parseFloat(form.totalAmount), specialRequests: form.specialRequests || undefined,
        }),
      });
      setShowModal(false);
      setForm(defaultForm);
      loadData();
    } catch (err: any) { alert(err.message); }
    finally { setSubmitting(false); }
  };

  const filtered = bookings.filter((b) =>
    b.guestName.toLowerCase().includes(search.toLowerCase()) ||
    b.property?.internalName?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="flex h-full items-center justify-center"><div className="h-7 w-7 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" /></div>;

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Prenotazioni</h1>
          <p className="mt-1 text-sm text-slate-500">{bookings.length} prenotazion{bookings.length === 1 ? 'e' : 'i'} totali</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors">
          <PlusIcon className="h-4 w-4" />
          Nuova prenotazione
        </button>
      </div>

      {/* Search */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Cerca ospite o proprieta..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-sm rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white py-20 text-center">
          <CalendarIcon className="h-12 w-12 text-slate-300 mb-3" />
          <p className="text-base font-medium text-slate-900">Nessuna prenotazione</p>
          <p className="text-sm text-slate-500 mt-1">{search ? 'Nessun risultato per la ricerca' : 'Aggiungi la prima prenotazione'}</p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <table className="w-full min-w-[700px]">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                {['Ospite', 'Proprieta', 'Check-in', 'Check-out', 'Importo', 'Piattaforma', 'Stato'].map((h) => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="px-5 py-3.5">
                    <p className="text-sm font-medium text-slate-900">{b.guestName}</p>
                    {b.guestEmail && <p className="text-xs text-slate-400">{b.guestEmail}</p>}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-slate-700">{b.property?.internalName ?? '-'}</td>
                  <td className="px-5 py-3.5 text-sm text-slate-700">{new Date(b.checkInDate).toLocaleDateString('it-IT')}</td>
                  <td className="px-5 py-3.5 text-sm text-slate-700">{new Date(b.checkOutDate).toLocaleDateString('it-IT')}</td>
                  <td className="px-5 py-3.5 text-sm font-semibold text-slate-900">{b.totalAmount?.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' })}</td>
                  <td className="px-5 py-3.5">
                    {b.platform && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                        {PLATFORM_LABEL[b.platform] ?? b.platform}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[b.status] ?? 'bg-slate-100 text-slate-600'}`}>
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="border-b border-slate-100 px-6 py-4 sticky top-0 bg-white z-10">
              <h2 className="text-lg font-semibold text-slate-900">Nuova prenotazione</h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Proprieta *</label>
                <select name="propertyId" value={form.propertyId} onChange={(e) => setForm({ ...form, propertyId: e.target.value })} required className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20">
                  <option value="">Seleziona...</option>
                  {properties.map((p) => <option key={p.id} value={p.id}>{p.internalName}</option>)}
                </select>
              </div>
              {[
                { key: 'guestName', label: 'Nome ospite *', type: 'text', required: true },
                { key: 'guestEmail', label: 'Email', type: 'email', required: false },
                { key: 'guestPhone', label: 'Telefono', type: 'tel', required: false },
              ].map((f) => (
                <div key={f.key}>
                  <label className="block text-xs font-medium text-slate-700 mb-1">{f.label}</label>
                  <input type={f.type} value={(form as any)[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} required={f.required} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20" />
                </div>
              ))}
              <div className="grid grid-cols-3 gap-2">
                {[{ k: 'adults', l: 'Adulti' }, { k: 'children', l: 'Bambini' }, { k: 'infants', l: 'Neonati' }].map(({ k, l }) => (
                  <div key={k}>
                    <label className="block text-xs font-medium text-slate-700 mb-1">{l}</label>
                    <input type="number" min="0" value={(form as any)[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20" />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[{ k: 'checkInDate', l: 'Check-in *' }, { k: 'checkOutDate', l: 'Check-out *' }].map(({ k, l }) => (
                  <div key={k}>
                    <label className="block text-xs font-medium text-slate-700 mb-1">{l}</label>
                    <input type="date" value={(form as any)[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} required className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20" />
                  </div>
                ))}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Importo totale (EUR) *</label>
                <input type="number" step="0.01" value={form.totalAmount} onChange={(e) => setForm({ ...form, totalAmount: e.target.value })} required className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Richieste speciali</label>
                <textarea value={form.specialRequests} onChange={(e) => setForm({ ...form, specialRequests: e.target.value })} rows={2} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 resize-none" />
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
