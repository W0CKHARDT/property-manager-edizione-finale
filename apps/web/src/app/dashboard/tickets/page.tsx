'use client';

import { useEffect, useState } from 'react';
import {
  ClipboardDocumentListIcon,
  PlusIcon,
  XMarkIcon,
  ChevronDownIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  FunnelIcon,
} from '@heroicons/react/24/outline';
import { apiFetch } from '../../../../lib/api';

// ─── Types ───────────────────────────────────────────────────────────────────

interface Property { id: string; internalName: string; city?: string; }

interface Ticket {
  id: string;
  propertyId: string;
  title: string;
  description: string;
  category: string;
  preset?: string;
  priority: string;
  status: string;
  notes?: string;
  reportedAt: string;
  resolvedAt?: string;
  property: { internalName: string; city?: string };
}

// ─── Constants ───────────────────────────────────────────────────────────────

const PRESETS: Record<string, string[]> = {
  comune: [
    'Perdita d\'acqua dal rubinetto',
    'Luce non funzionante',
    'Riscaldamento / caldaia guasta',
    'Serratura o porta rotta',
    'WiFi / internet non funzionante',
    'Elettrodomestico guasto',
    'Scarico intasato',
    'Finestra rotta o non si chiude',
  ],
  avanzato: [
    'Danno strutturale (muri, soffitto)',
    'Impianto elettrico principale in avaria',
    'Impianto idraulico principale',
    'Infiltrazioni / umidità strutturale',
    'Allagamento o danno da acqua',
    'Sostituzione caldaia / boiler',
    'Infissi da sostituire',
    'Problema ascensore / montacarichi',
  ],
};

const PRIORITY_META: Record<string, { label: string; color: string; border: string; dot: string }> = {
  bassa:   { label: 'Bassa',   color: 'bg-slate-100 text-slate-600',    border: 'border-l-slate-300',  dot: 'bg-slate-400' },
  media:   { label: 'Media',   color: 'bg-amber-100 text-amber-700',    border: 'border-l-amber-400',  dot: 'bg-amber-400' },
  alta:    { label: 'Alta',    color: 'bg-orange-100 text-orange-700',  border: 'border-l-orange-500', dot: 'bg-orange-500' },
  urgente: { label: 'Urgente', color: 'bg-rose-100 text-rose-700',      border: 'border-l-rose-500',   dot: 'bg-rose-500' },
};

const STATUS_META: Record<string, { label: string; color: string; icon: any }> = {
  aperto:         { label: 'Aperto',         color: 'bg-indigo-100 text-indigo-700',  icon: ClipboardDocumentListIcon },
  in_lavorazione: { label: 'In lavorazione', color: 'bg-amber-100 text-amber-700',    icon: ClockIcon },
  risolto:        { label: 'Risolto',        color: 'bg-emerald-100 text-emerald-700', icon: CheckCircleIcon },
  chiuso:         { label: 'Chiuso',         color: 'bg-slate-100 text-slate-500',    icon: CheckCircleIcon },
};

const CAT_LABELS: Record<string, string> = {
  comune:        'Problema comune',
  avanzato:      'Problema avanzato',
  personalizzato:'Personalizzato',
};
const CAT_COLOR: Record<string, string> = {
  comune:        'bg-blue-100 text-blue-700',
  avanzato:      'bg-violet-100 text-violet-700',
  personalizzato:'bg-slate-100 text-slate-600',
};

const STATUS_FLOW = ['aperto', 'in_lavorazione', 'risolto', 'chiuso'];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('it-IT', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const m = STATUS_META[status] ?? { label: status, color: 'bg-slate-100 text-slate-500', icon: ClipboardDocumentListIcon };
  const Icon = m.icon;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${m.color}`}>
      <Icon className="h-3 w-3" />
      {m.label}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: string }) {
  const m = PRIORITY_META[priority] ?? PRIORITY_META.media;
  return <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${m.color}`}><span className={`h-1.5 w-1.5 rounded-full ${m.dot}`} />{m.label}</span>;
}

function TicketCard({ ticket, onStatusChange, onDelete }: {
  ticket: Ticket;
  onStatusChange: (id: string, status: string) => void;
  onDelete: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const border = PRIORITY_META[ticket.priority]?.border ?? 'border-l-slate-300';

  return (
    <div className={`rounded-xl border-l-4 border border-slate-100 bg-white shadow-sm hover:shadow-md transition-all ${border}`}>
      <div className="p-5">
        {/* Top row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <span className="text-xs font-medium text-slate-400">{ticket.property.internalName}{ticket.property.city ? ` · ${ticket.property.city}` : ''}</span>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${CAT_COLOR[ticket.category] ?? 'bg-slate-100 text-slate-600'}`}>{CAT_LABELS[ticket.category] ?? ticket.category}</span>
              {ticket.preset && <span className="text-xs text-slate-400 italic truncate max-w-[160px]">{ticket.preset}</span>}
            </div>
            <h3 className="text-sm font-semibold text-slate-900 leading-snug">{ticket.title}</h3>
          </div>
          {/* Status dropdown */}
          <div className="relative shrink-0">
            <button
              onClick={() => setStatusOpen(v => !v)}
              className="flex items-center gap-1 text-xs"
            >
              <StatusBadge status={ticket.status} />
              <ChevronDownIcon className="h-3 w-3 text-slate-400" />
            </button>
            {statusOpen && (
              <div className="absolute right-0 top-7 z-20 w-44 rounded-xl border border-slate-100 bg-white shadow-xl py-1">
                {STATUS_FLOW.map(s => (
                  <button
                    key={s}
                    onClick={() => { onStatusChange(ticket.id, s); setStatusOpen(false); }}
                    className={`w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-slate-50 transition-colors ${ticket.status === s ? 'font-semibold text-indigo-600' : 'text-slate-700'}`}
                  >
                    <StatusBadge status={s} />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Badges row */}
        <div className="flex items-center gap-2 mt-3">
          <PriorityBadge priority={ticket.priority} />
          <span className="text-xs text-slate-400">{fmtDate(ticket.reportedAt)}</span>
          {ticket.resolvedAt && (
            <span className="text-xs text-emerald-500">Risolto {fmtDate(ticket.resolvedAt)}</span>
          )}
        </div>

        {/* Description preview */}
        <p className={`mt-3 text-sm text-slate-600 leading-relaxed ${expanded ? '' : 'line-clamp-2'}`}>
          {ticket.description}
        </p>
        {ticket.description.length > 120 && (
          <button onClick={() => setExpanded(v => !v)} className="text-xs text-indigo-500 hover:text-indigo-700 mt-1 font-medium">
            {expanded ? 'Mostra meno' : 'Mostra tutto'}
          </button>
        )}

        {/* Notes */}
        {ticket.notes && (
          <div className="mt-3 rounded-lg bg-amber-50 border border-amber-100 px-3 py-2">
            <p className="text-xs text-amber-800 font-medium mb-0.5">Note interne</p>
            <p className="text-xs text-amber-700 leading-relaxed">{ticket.notes}</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-slate-50 px-5 py-2.5 flex justify-end">
        <button
          onClick={() => onDelete(ticket.id)}
          className="text-xs text-slate-400 hover:text-rose-500 transition-colors font-medium"
        >
          Elimina ticket
        </button>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const defaultForm = {
  propertyId: '',
  category: '' as '' | 'comune' | 'avanzato' | 'personalizzato',
  preset: '',
  title: '',
  description: '',
  priority: 'media',
};

export default function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(defaultForm);

  // Filters
  const [filterCat, setFilterCat]     = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterProp, setFilterProp]   = useState('');

  const loadTickets = async (cat = filterCat, status = filterStatus, prop = filterProp) => {
    const params = new URLSearchParams();
    if (cat)    params.set('category',   cat);
    if (status) params.set('status',     status);
    if (prop)   params.set('propertyId', prop);
    const qs = params.toString();
    const data = await apiFetch<Ticket[]>(`/tickets${qs ? `?${qs}` : ''}`);
    setTickets(data ?? []);
  };

  useEffect(() => {
    Promise.all([
      apiFetch<Property[]>('/properties'),
      apiFetch<Ticket[]>('/tickets'),
    ]).then(([props, ticks]) => {
      setProperties(props ?? []);
      setTickets(ticks ?? []);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => { if (!loading) loadTickets(); }, [filterCat, filterStatus, filterProp]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.propertyId || !form.category || !form.title || !form.description) return;
    setSubmitting(true);
    try {
      const ticket = await apiFetch<Ticket>('/tickets', {
        method: 'POST',
        body: JSON.stringify({
          propertyId:  form.propertyId,
          title:       form.title.trim(),
          description: form.description.trim(),
          category:    form.category,
          preset:      form.preset || undefined,
          priority:    form.priority,
        }),
      });
      setTickets(prev => [...prev, ticket]);
      setShowModal(false);
      setForm(defaultForm);
    } catch (err: any) { alert(err.message); }
    finally { setSubmitting(false); }
  };

  const handleStatusChange = async (id: string, status: string) => {
    const updated = await apiFetch<Ticket>(`/tickets/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
    setTickets(prev => prev.map(t => t.id === id ? updated : t));
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Eliminare questo ticket?')) return;
    await apiFetch(`/tickets/${id}`, { method: 'DELETE' });
    setTickets(prev => prev.filter(t => t.id !== id));
  };

  const selectPreset = (preset: string) => {
    setForm(f => ({ ...f, preset, title: preset, description: f.description }));
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">

      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Segnalazioni</h1>
          <p className="mt-1 text-sm text-slate-500">Ticket di manutenzione ricevuti, in ordine cronologico</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
        >
          <PlusIcon className="h-4 w-4" />
          Nuovo ticket
        </button>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap gap-3 items-center">
        <FunnelIcon className="h-4 w-4 text-slate-400 shrink-0" />

        {/* Category filter */}
        <div className="flex rounded-xl border border-slate-200 bg-white overflow-hidden">
          {[{ value: '', label: 'Tutti' }, { value: 'comune', label: 'Comuni' }, { value: 'avanzato', label: 'Avanzati' }, { value: 'personalizzato', label: 'Personalizzati' }].map(opt => (
            <button
              key={opt.value}
              onClick={() => setFilterCat(opt.value)}
              className={`px-3 py-2 text-xs font-medium transition-colors ${filterCat === opt.value ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Status filter */}
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">Tutti gli stati</option>
          {Object.entries(STATUS_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>

        {/* Property filter */}
        {properties.length > 1 && (
          <select
            value={filterProp}
            onChange={e => setFilterProp(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Tutte le proprietà</option>
            {properties.map(p => <option key={p.id} value={p.id}>{p.internalName}</option>)}
          </select>
        )}

        <span className="ml-auto text-xs text-slate-400">{tickets.length} ticket</span>
      </div>

      {/* Ticket list */}
      {tickets.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 py-20 text-center">
          <ExclamationTriangleIcon className="h-12 w-12 text-slate-300 mb-4" />
          <p className="text-base font-medium text-slate-700">Nessuna segnalazione</p>
          <p className="text-sm text-slate-400 mt-1">I ticket aperti appariranno qui in ordine cronologico</p>
          <button
            onClick={() => setShowModal(true)}
            className="mt-5 flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
          >
            <PlusIcon className="h-4 w-4" />
            Crea il primo ticket
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map(t => (
            <TicketCard
              key={t.id}
              ticket={t}
              onStatusChange={handleStatusChange}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* ─── Modal ─────────────────────────────────────────────────────────── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl max-h-[90vh] overflow-y-auto">

            {/* Modal header */}
            <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-lg font-semibold text-slate-900">Nuova segnalazione</h2>
              <button onClick={() => { setShowModal(false); setForm(defaultForm); }} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors">
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">

              {/* Property */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">Proprietà *</label>
                <select
                  value={form.propertyId}
                  onChange={e => setForm(f => ({ ...f, propertyId: e.target.value }))}
                  required
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Seleziona proprietà…</option>
                  {properties.map(p => <option key={p.id} value={p.id}>{p.internalName}{p.city ? ` — ${p.city}` : ''}</option>)}
                </select>
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2 uppercase tracking-wide">Tipo di problema *</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['comune', 'avanzato', 'personalizzato'] as const).map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setForm(f => ({ ...f, category: cat, preset: '', title: cat === 'personalizzato' ? f.title : '' }))}
                      className={`rounded-xl border py-3 px-2 text-xs font-semibold text-center transition-all ${
                        form.category === cat
                          ? cat === 'comune'        ? 'border-blue-400 bg-blue-50 text-blue-700'
                          : cat === 'avanzato'      ? 'border-violet-400 bg-violet-50 text-violet-700'
                                                    : 'border-slate-400 bg-slate-50 text-slate-700'
                          : 'border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {cat === 'comune'        && <span>Problema<br/>comune</span>}
                      {cat === 'avanzato'      && <span>Problema<br/>avanzato</span>}
                      {cat === 'personalizzato'&& <span>Descrivi<br/>il problema</span>}
                    </button>
                  ))}
                </div>
              </div>

              {/* Presets (comune / avanzato) */}
              {(form.category === 'comune' || form.category === 'avanzato') && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2 uppercase tracking-wide">Problema frequente</label>
                  <div className="flex flex-wrap gap-2">
                    {PRESETS[form.category].map(p => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => selectPreset(p)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                          form.preset === p
                            ? 'border-indigo-400 bg-indigo-50 text-indigo-700'
                            : 'border-slate-200 text-slate-600 hover:border-indigo-300 hover:bg-indigo-50/50'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Title */}
              {form.category && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">Titolo *</label>
                  <input
                    value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    required
                    placeholder="Es. Perdita dal rubinetto bagno principale"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              )}

              {/* Description */}
              {form.category && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">Descrizione *</label>
                  <textarea
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    required
                    rows={4}
                    placeholder="Descrivi il problema con più dettagli possibili: dove si trova, quando si è verificato, se è peggiorato..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 placeholder-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              )}

              {/* Priority */}
              {form.category && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2 uppercase tracking-wide">Priorità</label>
                  <div className="flex gap-2">
                    {Object.entries(PRIORITY_META).map(([k, m]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setForm(f => ({ ...f, priority: k }))}
                        className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition-all ${
                          form.priority === k
                            ? `${m.color} border-current`
                            : 'border-slate-200 text-slate-500 hover:border-slate-300'
                        }`}
                      >
                        <span className={`h-2 w-2 rounded-full ${m.dot}`} />
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setForm(defaultForm); }}
                  className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  disabled={submitting || !form.category || !form.title || !form.description || !form.propertyId}
                  className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40 transition-colors flex items-center justify-center gap-2"
                >
                  {submitting ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" /> : 'Apri ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
