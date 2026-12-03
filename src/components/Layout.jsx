import { motion } from 'motion/react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import Avatar from '@/components/Avatar'
import Eyebrow from '@/components/Eyebrow'
import { cx } from '@/lib/cx'
import { roleLabel } from '@/lib/labels'
import { useAuth } from '@/hooks/useAuth'
import { useProfile } from '@/hooks/useProfile'
import { useUnreadMentions } from '@/features/chat/useUnreadMentions'

const LINKS = [
  { to: '/', label: 'Hoy', short: 'Hoy', end: true },
  { to: '/feed', label: 'Feed del equipo', short: 'Equipo' },
  { to: '/chat', label: 'Chat', short: 'Chat', badge: 'mentions' },
  { to: '/catchup', label: '¿Qué me perdí?', short: 'Resumen' },
  { to: '/decisions', label: 'Decisiones', short: 'Decisiones' },
  { to: '/dashboard', label: 'Dashboard', short: 'Panel', leadOnly: true },
]

function Dot({ active, className }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        'size-1.5 shrink-0 rounded-full',
        active ? 'bg-accent' : 'bg-faint',
        className,
      )}
    />
  )
}

function Badge({ count, className }) {
  if (!count) return null
  return (
    <span
      aria-label={`${count} sin leer`}
      className={cx(
        'rounded-full bg-accent px-1.5 text-[10px] font-semibold leading-4 text-white',
        className,
      )}
    >
      {count > 9 ? '9+' : count}
    </span>
  )
}

function Brand() {
  return (
    <span className="flex items-center gap-2 text-[15px] font-semibold">
      <span aria-hidden="true" className="size-2 rounded-full bg-accent" />
      Pulse
    </span>
  )
}

function sideClass({ isActive }) {
  return cx(
    'flex min-h-10 items-center gap-2.5 rounded-control px-3 text-[13px] transition-colors',
    isActive
      ? 'bg-sidebar-active text-white'
      : 'text-sidebar-text hover:bg-sidebar-hover hover:text-white',
  )
}

function bottomClass({ isActive }) {
  return cx(
    'flex min-h-14 flex-1 flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium',
    isActive ? 'text-white' : 'text-sidebar-text',
  )
}

function SignOut({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-control px-2 py-1.5 text-xs text-sidebar-text hover:bg-sidebar-hover hover:text-white"
    >
      Salir
    </button>
  )
}

export default function Layout() {
  const { signOut } = useAuth()
  const { profile, team, teamId, userId, isLead } = useProfile()
  const { pathname } = useLocation()
  const unread = useUnreadMentions({ userId, teamId, onChat: pathname === '/chat' })
  const links = LINKS.filter((link) => !link.leadOnly || isLead)

  return (
    <div className="min-h-dvh pb-16 md:pb-0 md:pl-56">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-surface focus:p-2"
      >
        Saltar al contenido
      </a>

      <aside className="on-dark fixed inset-y-0 left-0 z-30 hidden w-56 flex-col bg-sidebar p-4 text-white md:flex">
        <div className="px-2 pt-1">
          <Brand />
        </div>
        <Eyebrow className="mt-7 px-3 text-faint">
          {team?.name ? `Equipo ${team.name.replace(/^equipo\s+/i, '')}` : 'Equipo'}
        </Eyebrow>
        <nav aria-label="Principal" className="mt-2 flex flex-col gap-0.5">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={sideClass}>
              {({ isActive }) => (
                <>
                  <Dot active={isActive} />
                  {link.label}
                  {link.badge && <Badge count={unread} className="ml-auto" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto flex items-center gap-2.5 px-1">
          <Avatar name={profile?.full_name} />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-[13px] font-medium">{profile?.full_name}</p>
            <p className="text-[11px] text-sidebar-text">{roleLabel(profile?.role)}</p>
          </div>
          <SignOut onClick={signOut} />
        </div>
      </aside>

      <header className="on-dark sticky top-0 z-30 flex items-center gap-3 bg-sidebar px-4 py-2.5 text-white md:hidden">
        <Brand />
        <span className="truncate text-xs text-sidebar-text">{team?.name}</span>
        <div className="ml-auto flex items-center gap-1">
          <Avatar name={profile?.full_name} size="sm" />
          <SignOut onClick={signOut} />
        </div>
      </header>

      <main id="contenido" className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8">
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        >
          <Outlet />
        </motion.div>
      </main>

      <nav
        aria-label="Principal móvil"
        className="on-dark fixed inset-x-0 bottom-0 z-40 flex border-t border-sidebar-active bg-sidebar md:hidden"
      >
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} end={link.end} className={bottomClass}>
            {({ isActive }) => (
              <>
                <Dot active={isActive} />
                <span className="relative">
                  {link.short}
                  {link.badge && (
                    <Badge count={unread} className="absolute -right-4 -top-3" />
                  )}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
