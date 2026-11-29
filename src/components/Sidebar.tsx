import { useRef } from 'react';
import { Link, useLocation } from 'react-router';
import { useAuth } from '../context/useAuth';
import { Brand, Icon } from './PortalUI';
import './Sidebar.css';

type Destinos = { inicio: string; pedidos: string };

const destinosPorPerfil = new Map<string, Destinos>([
  ['ADMIN', { inicio: '/admin', pedidos: '/admin/pedidos' }],
  ['TECNICO', { inicio: '/tecnico/home', pedidos: '/tecnico/home#orders-title' }],
  ['GERENTE', { inicio: '/gerente/home', pedidos: '/gerente/home#orders-title' }],
]);

export default function Sidebar() {
  const menuMobile = useRef<HTMLDetailsElement>(null);
  const { user } = useAuth();
  const { pathname, hash } = useLocation();
  const rotaAtual = pathname.replace(/\/+$/, '').toLowerCase() + hash;
  const destinos = destinosPorPerfil.get(user?.role ?? '');
  const inicio = destinos?.inicio ?? '/perfil';
  const itens = [
    { nome: 'Visão geral', icone: 'overview', rota: destinos?.inicio },
    { nome: 'Pedidos', icone: 'orders', rota: destinos?.pedidos },
    { nome: 'Meu perfil', icone: 'profile', rota: '/perfil' },
    { nome: 'Sobre o portal', icone: 'info', rota: '/about' },
  ] as const;

  function fecharMenu() {
    menuMobile.current?.removeAttribute('open');
  }

  const links = (
    <ul className="sidebar-items">
      {itens.map(({ nome, icone, rota }) => rota && (
        <li key={rota}>
          <Link className="sidebar-item" to={rota} onClick={fecharMenu}
            aria-current={rotaAtual === rota ? (hash ? 'location' : 'page') : undefined}>
            <Icon name={icone} />
            {nome}
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <aside className="portal-sidebar">
      <div className="sidebar-inner">
        <Link className="sidebar-brand" to={inicio} onClick={fecharMenu}>
          <Brand />
        </Link>
        <nav className="sidebar-desktop" aria-label="Menu do portal">
          {links}
        </nav>
        <details className="sidebar-menu" ref={menuMobile} onKeyDown={(event) => {
          if (event.key !== 'Escape' || !event.currentTarget.open) return;
          fecharMenu();
          event.currentTarget.querySelector('summary')?.focus();
        }}>
          <summary><span>Menu</span><Icon name="chevron" /></summary>
          <nav aria-label="Menu do portal">
            {links}
          </nav>
        </details>
      </div>
    </aside>
  );
}
