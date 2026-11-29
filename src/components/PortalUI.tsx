import type { ReactNode } from 'react';
import './PortalUI.css';

const paths = {
  overview: 'M3 4h7v7H3z M14 4h7v4h-7z M3 15h7v5H3z M14 12h7v8h-7z',
  orders: 'M7 3h7l4 4v14H6V3h1Z M14 3v5h4 M9 12h6 M9 16h5',
  team: 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M18 15a4 4 0 0 1 3 4v2 M15 5a4 4 0 0 1 0 7 M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  profile: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z M12 11v6 M12 7h.01',
  chevron: 'm6 9 6 6 6-6',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  logout: 'M10 4H5v16h5 M9 12h12m-4-4 4 4-4 4',
} as const;

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.65"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

export function Brand() {
  return (
    <span className="portal-brand">
      <img src={import.meta.env.BASE_URL + 'favicon.svg'} width="36" height="36" alt="" />
      <span>TechFix<span>Org</span></span>
    </span>
  );
}

export function UserAvatar({ nome }: { nome: string }) {
  const iniciais = nome.trim().split(/\s+/u).slice(0, 2)
    .map((parte) => Array.from(parte)[0]).join('').toLocaleUpperCase('pt-BR');
  return <span className="user-avatar" aria-hidden="true">{iniciais}</span>;
}

export function PageIntro({ id, label, title, children, action }: {
  id: string;
  label?: string;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <header className="page-intro">
      <div>
        {label && <p className="section-label">{label}</p>}
        <h1 id={id}>{title}</h1>
        {children}
      </div>
      {action}
    </header>
  );
}
