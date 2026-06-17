'use client';

import { useEffect, useState } from 'react';
import { LinkIcon, CheckCircleIcon, XCircleIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import { apiFetch } from '../../../../lib/api';

interface PlatformStatus { connected: boolean; lastSyncAt?: string | null; hasApiKey?: boolean; }

export default function IntegrationsPage() {
  const [airbnb, setAirbnb] = useState<PlatformStatus>({ connected: false });
  const [booking, setBooking] = useState<PlatformStatus>({ connected: false });
  const [apiKey, setApiKey] = useState('');
  const [apiSecret, setApiSecret] = useState('');
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    Promise.all([apiFetch<PlatformStatus>('/platforms/airbnb/status'), apiFetch<PlatformStatus>('/platforms/booking/status')])
      .then(([a, b]) => { setAirbnb(a); setBooking(b); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const connectAirbnb = async () => {
    await apiFetch('/platforms/airbnb/auth');
    const s = await apiFetch<PlatformStatus>('/platforms/airbnb/status');
    setAirbnb(s);
  };

  const connectBooking = async () => {
    if (!apiKey || !apiSecret) { alert('Inserisci API Key e Secret'); return; }
    await apiFetch(`/platforms/booking/auth?apiKey=${encodeURIComponent(apiKey)}&apiSecret=${encodeURIComponent(apiSecret)}`);
    const s = await apiFetch<PlatformStatus>('/platforms/booking/status');
    setBooking(s);
    setShowBookingForm(false);
    setApiKey(''); setApiSecret('');
  };

  const importFromBooking = async () => {
    setImporting(true);
    try {
      const res: any = await apiFetch('/admin/import-booking-properties', { method: 'POST' });
      alert(`Importate ${res.created ?? 0} nuove proprieta da Booking.com`);
    } catch (err: any) { alert(`Errore: ${err.message}`); }
    finally { setImporting(false); }
  };

  const runSync = async () => {
    setSyncing(true);
    try {
      await apiFetch('/sync/run', { method: 'POST' });
      alert('Sincronizzazione completata');
    } catch (err: any) { alert(`Errore: ${err.message}`); }
    finally { setSyncing(false); }
  };

  if (loading) return <div className="flex h-full items-center justify-center"><div className="h-7 w-7 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" /></div>;

  const platforms = [
    {
      key: 'airbnb',
      name: 'Airbnb',
      description: 'Sincronizza prenotazioni e disponibilita da Airbnb',
      status: airbnb,
      color: 'bg-rose-50 border-rose-200',
      iconColor: 'text-rose-500',
      action: connectAirbnb,
      actionLabel: airbnb.connected ? 'Riconnetti' : 'Connetti',
    },
    {
      key: 'booking',
      name: 'Booking.com',
      description: 'Importa proprieta e prenotazioni da Booking.com',
      status: booking,
      color: 'bg-blue-50 border-blue-200',
      iconColor: 'text-blue-500',
      action: () => setShowBookingForm(true),
      actionLabel: booking.connected ? 'Riconnetti' : 'Connetti',
    },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Integrazioni</h1>
        <p className="mt-1 text-sm text-slate-500">Connetti le piattaforme di prenotazione al gestionale</p>
      </div>

      {/* Platform cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 mb-8">
        {platforms.map((p) => (
          <div key={p.key} className={`rounded-xl border ${p.color} p-6`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-sm`}>
                  <LinkIcon className={`h-5 w-5 ${p.iconColor}`} />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">{p.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{p.description}</p>
                </div>
              </div>
              {p.status.connected
                ? <CheckCircleIcon className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                : <XCircleIcon className="h-5 w-5 text-slate-400 flex-shrink-0" />
              }
            </div>

            <div className="flex items-center justify-between">
              <span className={`text-xs font-medium ${p.status.connected ? 'text-emerald-700' : 'text-slate-500'}`}>
                {p.status.connected ? 'Connesso' : 'Non connesso'}
                {p.status.lastSyncAt && ` · Sync ${new Date(p.status.lastSyncAt).toLocaleDateString('it-IT')}`}
              </span>
              <button
                onClick={p.action}
                className="rounded-lg bg-white border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 shadow-sm transition-colors"
              >
                {p.actionLabel}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Booking.com API form */}
      {showBookingForm && (
        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900 mb-4">Credenziali Booking.com API</h3>
          <div className="space-y-3 max-w-sm">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">API Key</label>
              <input type="text" value={apiKey} onChange={(e) => setApiKey(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">API Secret</label>
              <input type="password" value={apiSecret} onChange={(e) => setApiSecret(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20" />
            </div>
            <div className="flex gap-2">
              <button onClick={connectBooking} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors">Salva e connetti</button>
              <button onClick={() => setShowBookingForm(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">Annulla</button>
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900 mb-1">Importa da Booking.com</h3>
          <p className="text-sm text-slate-500 mb-4">Importa automaticamente tutte le proprieta dal tuo account Booking.com</p>
          <button onClick={importFromBooking} disabled={importing} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors">
            {importing ? <><ArrowPathIcon className="h-4 w-4 animate-spin" />Importazione...</> : 'Importa proprieta'}
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900 mb-1">Sincronizzazione manuale</h3>
          <p className="text-sm text-slate-500 mb-4">Forza una sincronizzazione immediata con tutte le piattaforme collegate</p>
          <button onClick={runSync} disabled={syncing} className="flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900 disabled:opacity-50 transition-colors">
            {syncing ? <><ArrowPathIcon className="h-4 w-4 animate-spin" />Sincronizzazione...</> : <><ArrowPathIcon className="h-4 w-4" />Sincronizza ora</>}
          </button>
        </div>
      </div>
    </div>
  );
}
