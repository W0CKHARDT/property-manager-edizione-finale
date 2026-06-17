'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  HomeIcon,
  BuildingOffice2Icon,
  CalendarIcon,
  CalendarDaysIcon,
  UsersIcon,
  WrenchScrewdriverIcon,
  LinkIcon,
  ArrowRightOnRectangleIcon,
  BuildingLibraryIcon,
  FolderOpenIcon,
  ClipboardDocumentListIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';

type NavItem = {
  name: string;
  href: string;
  icon: React.ElementType;
  minRole?: 'MANAGER' | 'ADMIN';
};

const navigation: NavItem[] = [
  { name: 'Dashboard',    href: '/dashboard',               icon: HomeIcon },
  { name: 'Proprieta',    href: '/dashboard/properties',    icon: BuildingOffice2Icon },
  { name: 'Prenotazioni', href: '/dashboard/bookings',      icon: CalendarIcon },
  { name: 'Calendario',   href: '/dashboard/calendar',      icon: CalendarDaysIcon },
  { name: 'Proprietari',  href: '/dashboard/owners',        icon: UsersIcon },
  { name: 'Documenti',    href: '/dashboard/documents',     icon: FolderOpenIcon },
  { name: 'Manutenzione', href: '/dashboard/maintenance',   icon: WrenchScrewdriverIcon,  minRole: 'MANAGER' },
  { name: 'Segnalazioni', href: '/dashboard/tickets',       icon: ClipboardDocumentListIcon },
  { name: 'Utenti',       href: '/dashboard/users',         icon: UserGroupIcon,          minRole: 'ADMIN' },
  { name: 'Integrazioni', href: '/dashboard/integrations',  icon: LinkIcon,               minRole: 'ADMIN' },
];

const ROLE_WEIGHT = { VIEWER: 0, MANAGER: 1, ADMIN: 2 } as const;

export function Sidebar() {
  const pathname = usePathname();
  const { role, logout } = useAuth();

  const visible = navigation.filter(item => {
    if (!item.minRole) return true;
    if (!role) return false;
    return ROLE_WEIGHT[role] >= ROLE_WEIGHT[item.minRole];
  });

  return (
    <aside className="flex h-full w-60 flex-shrink-0 flex-col bg-slate-900">
      {/* Brand */}
      <div className="flex h-16 items-center gap-3 border-b border-slate-800 px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500 shadow-lg">
          <BuildingLibraryIcon className="h-4 w-4 text-white" />
        </div>
        <div>
          <p className="text-sm font-semibold text-white leading-none">Property</p>
          <p className="text-xs text-indigo-400 leading-none mt-0.5">Manager</p>
        </div>
      </div>

      {/* Role badge */}
      {role && (
        <div className="px-5 pt-3 pb-1">
          <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
            role === 'ADMIN'   ? 'bg-indigo-500/10 text-indigo-300 ring-indigo-500/20' :
            role === 'MANAGER' ? 'bg-amber-500/10 text-amber-300 ring-amber-500/20' :
                                 'bg-slate-500/10 text-slate-400 ring-slate-500/20'
          }`}>
            {role}
          </span>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-3">
        {visible.map((item) => {
          const active =
            item.href === '/dashboard'
              ? pathname === '/dashboard'
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150 ${
                active
                  ? 'bg-indigo-500/15 text-indigo-300'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
              }`}
            >
              <item.icon className={`h-4 w-4 flex-shrink-0 transition-colors ${active ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
              {item.name}
              {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-400" />}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-800 p-3">
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition-colors hover:bg-white/5 hover:text-slate-200"
        >
          <ArrowRightOnRectangleIcon className="h-4 w-4" />
          Esci
        </button>
      </div>
    </aside>
  );
}
