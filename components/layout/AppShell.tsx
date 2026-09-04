'use client';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import type { NavId } from '@/types';
import { useCBTMode } from '@/hooks/useCBTMode';
import { useDarkMode } from '@/hooks/useDarkMode';

const NAV: { id: NavId; label: string; href: string; icon: string }[] = [
  { id: 'dashboard',  label: 'Dashboard',  href: '/dashboard',  icon: '◈' },
  { id: 'vocabulary', label: 'Vocabulary', href: '/vocabulary', icon: '⬡' },
  { id: 'listening',  label: 'Listening',  href: '/listening',  icon: '◎' },
  { id: 'reading',    label: 'Reading',    href: '/reading',    icon: '▤' },
  { id: 'writing',    label: 'Writing',    href: '/writing',    icon: '✦' },
  { id: 'speaking',   label: 'Speaking',   href: '/speaking',   icon: '◉' },
  { id: 'stats',      label: 'Stats',      href: '/stats',      icon: '▲' },
  { id: 'settings',   label: 'Settings',   href: '/settings',   icon: '⚙' },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { cbt, toggle } = useCBTMode();
  // Mounted here rather than on Settings alone, so the theme applies app-wide.
  useDarkMode();

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(href + '/');
  }

  const sidebarBg   = cbt ? 'bg-cbt-head' : 'bg-surface';
  const sideBorder  = cbt ? 'border-white/10' : 'border-border';
  const logoLabel   = cbt ? 'text-white/50' : 'text-ink-faint';
  const logoTitle   = cbt ? 'text-white' : 'text-ink';
  const navActive   = cbt ? 'bg-white/20 text-white font-semibold' : 'bg-surface-alt text-ink font-semibold';
  const navInactive = cbt ? 'text-white/60 hover:bg-white/10 hover:text-white' : 'text-ink-soft hover:bg-surface-alt hover:text-ink';
  const mobileActive   = cbt ? 'text-white' : 'text-ink';
  const mobileInactive = cbt ? 'text-white/40' : 'text-ink-faint';
  const mobileBg    = cbt ? 'bg-cbt-head border-white/10' : 'bg-surface border-border';

  return (
    <div className="flex h-full">
      {/* Desktop sidebar */}
      <aside className={`hidden lg:flex flex-col w-[220px] flex-shrink-0 border-r ${sideBorder} ${sidebarBg} fixed top-0 left-0 bottom-0 z-40 transition-colors duration-200`}>
        {/* Logo */}
        <div className={`px-5 py-5 border-b ${sideBorder}`}>
          <p className={`text-[10px] font-ui font-bold tracking-[0.2em] uppercase ${logoLabel} mb-0.5`}>
            {cbt ? 'Test Mode' : 'Study'}
          </p>
          <h1 className={`text-[17px] font-ui font-bold tracking-tight ${logoTitle}`}>IELTS</h1>
        </div>

        {/* Nav items */}
        <nav className="flex-1 py-3 overflow-y-auto">
          {NAV.map(item => (
            <Link
              key={item.id}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg text-[13px] font-ui transition-colors
                ${isActive(item.href) ? navActive : navInactive}`}
            >
              <span className="text-[16px] w-5 text-center leading-none">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        {/* CBT toggle */}
        <div className={`p-4 border-t ${sideBorder}`}>
          <button
            onClick={toggle}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[12px] font-ui transition-all
              ${cbt ? 'bg-white/15 text-white hover:bg-white/20' : 'bg-surface-alt text-ink-soft hover:text-ink'}`}
          >
            <span className="font-medium">CBT Mode</span>
            {/* Toggle switch */}
            <span className={`flex w-9 h-5 rounded-full items-center px-0.5 transition-colors ${cbt ? 'bg-cbt-blue justify-end' : 'bg-border-strong justify-start'}`}>
              <span className="w-4 h-4 bg-white rounded-full shadow-sm" />
            </span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 lg:ml-[220px] min-h-full flex flex-col pb-16 lg:pb-0">
        {/* Settings button top-right (mobile only) */}
        <div className="lg:hidden fixed top-3 right-4 z-50">
          <Link href="/settings" className={`flex items-center justify-center w-8 h-8 rounded-full ${isActive('/settings') ? 'text-ink' : 'text-ink-faint'} hover:text-ink transition-colors`}>
            <span className="text-[18px] leading-none">⚙</span>
          </Link>
        </div>
        {children}
      </main>

      {/* Mobile bottom nav */}
      <nav className={`lg:hidden fixed bottom-0 left-0 right-0 ${mobileBg} border-t pb-safe z-40 flex transition-colors duration-200`}>
        {NAV.slice(0, 7).map(item => (
          <Link
            key={item.id}
            href={item.href}
            className={`flex-1 flex flex-col items-center gap-0.5 py-2.5 text-center transition-colors
              ${isActive(item.href) ? mobileActive : mobileInactive}`}
          >
            <span className="text-[18px] leading-none">{item.icon}</span>
            <span className={`text-[9px] font-ui tracking-wide ${isActive(item.href) ? 'font-semibold' : ''}`}>
              {item.label}
            </span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
