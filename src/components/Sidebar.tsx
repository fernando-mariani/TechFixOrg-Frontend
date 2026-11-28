import { useRef } from 'react';
import { Link, useLocation } from 'react-router';
import { useAuth } from '../context/useAuth';
import './Sidebar.css';

type DestinosMenu = { inicio?: string; pedidos?: string; equipe?: string; perfil: string };

const destinosPorPerfil = new Map<string, Omit<DestinosMenu, 'perfil'>>([
  ['ADMIN', { inicio: '/admin', equipe: '/admin#users-title' }],
  ['TECNICO', { inicio: '/tecnico/home', pedidos: '/tecnico/home#orders-title' }],
  ['GERENTE', { inicio: '/gerente/home', pedidos: '/gerente/home#orders-title' }],
]);

const itens: { nome: string; icone: string; destino?: keyof DestinosMenu }[] = [
  { nome: 'Visão geral', destino: 'inicio', icone: 'M3 10l9-7 9 7v10H3z M9 20v-6h6v6' },
  { nome: 'Pedidos', destino: 'pedidos', icone: 'M6 4h12v16H6z M9 9h6 M9 13h6 M9 17h4' },
  { nome: 'Equipe', destino: 'equipe', icone: 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M18 15a4 4 0 0 1 3 4v2 M14 5a4 4 0 0 1 0 7 M14 9a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z' },
  { nome: 'Perfil', destino: 'perfil', icone: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z' },
  { nome: 'Configurações', icone: 'M4 6h16 M4 12h16 M4 18h16 M8 4v4 M16 10v4 M10 16v4' },
  { nome: 'Ajuda', icone: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z M9 9a3 3 0 1 1 4 2.8c-.7.3-1 1-1 2.2 M12 17h.01' },
];

function ItensMenu({ destinos, aoNavegar }: { destinos: DestinosMenu; aoNavegar?: () => void }) {
  const { pathname, hash } = useLocation();
  const rotaAtual = pathname.replace(/\/+$/, '').toLowerCase() + hash;

  return <ul className="sidebar-items">
    {itens.map(({ nome, icone, destino }) => {
      const rota = destino ? destinos[destino] : undefined;
      const conteudo = <>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={icone} />
        </svg>
        {nome}
      </>;

      return (
        <li key={nome}>
          {rota ? (
            <Link className="sidebar-item" to={rota} onClick={aoNavegar}
              aria-current={rotaAtual === rota ? (hash ? 'location' : 'page') : undefined}>
              {conteudo}
            </Link>
          ) : <button className="sidebar-item" type="button">{conteudo}</button>}
        </li>
      );
    })}
  </ul>;
}

export default function Sidebar() {
  const menuMobile = useRef<HTMLDetailsElement>(null);
  const { user } = useAuth();
  const destinos = { ...destinosPorPerfil.get(user?.role ?? ''), perfil: '/perfil' };

  return <nav className="portal-sidebar" aria-label="Menu do portal">
    <div className="sidebar-desktop">
      <p className="sidebar-title">Menu do portal</p>
      <ItensMenu destinos={destinos} />
    </div>
    <details ref={menuMobile} className="sidebar-mobile">
      <summary>
        Menu do portal
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
          <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <ItensMenu destinos={destinos} aoNavegar={() => menuMobile.current?.removeAttribute('open')} />
    </details>
  </nav>;
}
