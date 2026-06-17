'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
  BuildingOffice2Icon, CalendarIcon, CheckCircleIcon, ChartBarIcon,
  ArrowRightIcon, ClockIcon,
} from '@heroicons/react/24/outline';
import { apiFetch } from '../../../lib/api';

interface Stats {
  totalProperties: number;
  totalBookings: number;
  activeBookings: number;
  occupancyRate: number;
  monthlyRevenue: number;
  monthlyBookings: { month: string; count: number }[];
  recentBookings: any[];
}

const kpiCards = (stats: Stats) => [
  {
    label: 'Proprieta totali',
    value: stats.totalProperties,
    icon: BuildingOffice2Icon,
    color: 'text-indigo-600',
    bg: 'bg-indigo-50',
    border: 'border-indigo-100',
  },
  {
    label: 'Prenotazioni totali',
    value: stats.totalBookings,
    icon: CalendarIcon,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
    border: 'border-emerald-100',
  },
  {
    label: 'Prenotazioni attive',
    value: stats.activeBookings,
    icon: CheckCircleIcon,
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    border: 'border-amber-100',
  },
  {
    label: 'Tasso occupazione',
    value: `${stats.occupancyRate}%`,
    icon: ChartBarIcon,
    color: 'text-violet-600',
    bg: 'bg-violet-50',
    border: 'border-violet-100',
  },
];

const quickLinks = [
  { href: '/dashboard/properties', label: 'Proprieta', desc: 'Gestisci il portfolio', icon: BuildingOffice2Icon },
  { href: '/dashboard/bookings',   label: 'Prenotazioni', desc: 'Visualizza e crea', icon: CalendarIcon },
  { href: '/dashboard/owners',     label: 'Proprietari', desc: 'Rubrica proprietari', icon: ClockIcon },
];

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    CONFIRMED: 'bg-emerald-100 text-emerald-700',
    PENDING:   'bg-amber-100 text-amber-700',
    CANCELLED: 'bg-rose-100 text-rose-700',
    COMPLETED: 'bg-slate-100 text-slate-600',
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${map[status] ?? 'bg-slate-100 text-slate-600'}`}>
      {status}
    </span>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([apiFetch<any[]>('/properties'), apiFetch<any[]>('/bookings')])
      .then(([properties, bookings]) => {
        const totalProperties = properties.length;
        const totalBookings = bookings.length;
        const activeBookings = bookings.filter((b) => b.status === 'CONFIRMED').length;
        const occupancyRate = totalProperties > 0 ? Math.round((activeBookings / (totalProperties * 30)) * 100) : 0;
        const monthlyRevenue = bookings
          .filter((b) => b.status === 'CONFIRMED')
          .reduce((acc: number, b: any) => acc + (b.totalAmount || 0), 0);

        const monthlyMap = new Map<string, { month: string; count: number }>();
        bookings.forEach((b: any) => {
          const d = new Date(b.checkInDate);
          const key = `${d.getFullYear()}-${d.getMonth()}`;
          const label = d.toLocaleString('it-IT', { month: 'short' });
          const prev = monthlyMap.get(key);
          monthlyMap.set(key, { month: label, count: (prev?.count ?? 0) + 1 });
        });

        setStats({
          totalProperties,
          totalBookings,
          activeBookings,
          occupancyRate,
          monthlyRevenue,
          monthlyBookings: Array.from(monthlyMap.values()),
          recentBookings: bookings.slice(0, 5),
        });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Panoramica del portfolio immobiliare</p>
      </div>

      {/* KPI Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards(stats).map((card) => (
          <div key={card.label} className={`rounded-xl border ${card.border} bg-white p-5 shadow-sm`}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-slate-500">{card.label}</p>
              <div className={`rounded-lg ${card.bg} p-2`}>
                <card.icon className={`h-4 w-4 ${card.color}`} />
              </div>
            </div>
            <p className="text-3xl font-bold text-slate-900">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Chart */}
        <div className="xl:col-span-2 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900 mb-5">Prenotazioni per mese</h2>
          {stats.monthlyBookings.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats.monthlyBookings} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} name="Prenotazioni" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-56 items-center justify-center rounded-lg bg-slate-50">
              <p className="text-sm text-slate-400">Nessuna prenotazione da visualizzare</p>
            </div>
          )}
        </div>

        {/* Quick links */}
        <div className="flex flex-col gap-3">
          {quickLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-indigo-200 hover:shadow-md transition-all duration-150 group"
            >
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-50 group-hover:bg-indigo-100 transition-colors">
                <link.icon className="h-5 w-5 text-indigo-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-900">{link.label}</p>
                <p className="text-xs text-slate-500">{link.desc}</p>
              </div>
              <ArrowRightIcon className="h-4 w-4 text-slate-400 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all" />
            </Link>
          ))}
        </div>
      </div>

      {/* Recent bookings */}
      {stats.recentBookings.length > 0 && (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">Ultime prenotazioni</h2>
            <Link href="/dashboard/bookings" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
              Vedi tutte
            </Link>
          </div>
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                {['Ospite', 'Proprieta', 'Check-in', 'Importo', 'Stato'].map((h) => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats.recentBookings.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-3 text-sm font-medium text-slate-900">{b.guestName}</td>
                  <td className="px-6 py-3 text-sm text-slate-600">{b.property?.internalName ?? '-'}</td>
                  <td className="px-6 py-3 text-sm text-slate-600">{new Date(b.checkInDate).toLocaleDateString('it-IT')}</td>
                  <td className="px-6 py-3 text-sm font-medium text-slate-900">{b.totalAmount?.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' })}</td>
                  <td className="px-6 py-3"><StatusBadge status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
