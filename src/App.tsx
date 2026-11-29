import './App.css';
import { useEffect, useRef } from 'react';
import {
  BrowserRouter,
  Link,
  Outlet,
  Routes,
  Route,
  useLocation,
  useNavigationType,
} from "react-router";
import Login from './Screen/Login/Login';
import Cadastro from './Screen/Cadastro/Cadastro';
import Home from './Screen/Tecnico/Home/Home';
import Admin from './Screen/Admin/Admin';
import Gerente from './Screen/Gerente/Gerente';
import Perfil from './Screen/Perfil/Perfil';
import { GerenteProvider } from './context/GerenteContext';
import { AdminProvider } from './context/AdminContext';
import { TecnicoProvider } from './context/TecnicoContext';
import { PerfilProvider } from './context/PerfilContext';
import Sidebar from './components/Sidebar';
import { Icon, PageIntro, UserAvatar } from './components/PortalUI';
import { useAuth } from './context/useAuth';
import { inicioDoPerfil } from './rotasPorPerfil';
import type { PerfilOperacional } from './rotasPorPerfil';
import type { User } from './types/AuthTypes';

const areas = new Map([
  ['/admin', { label: 'Administração', contentId: 'admin-content' }],
  ['/admin/pedidos', { label: 'Administração', contentId: 'home-content' }],
  ['/tecnico/home', { label: 'Área do técnico', contentId: 'home-content' }],
  ['/gerente/home', { label: 'Área do gerente', contentId: 'home-content' }],
  ['/perfil', { label: 'Minha conta', contentId: 'perfil-content' }],
  ['/about', { label: 'Sobre', contentId: 'about-content' }],
]);

const avisosDeAcesso = {
  validando: {
    titulo: 'Verificando sessão',
    mensagem: 'Aguarde enquanto verificamos sua sessão.',
    acao: null,
  },
  login: {
    titulo: 'Login necessário',
    mensagem: 'Volte para a tela de login e entre com sua conta para acessar esta página.',
    acao: 'Voltar para o login',
  },
  negado: {
    titulo: 'Acesso negado',
    mensagem: 'Seu perfil não tem permissão para acessar esta página.',
    acao: 'Voltar para minha área',
  },
} as const;

function AvisoDeAcesso({ estado, destino = '/login' }: { estado: keyof typeof avisosDeAcesso; destino?: string }) {
  const cabecalho = useRef<HTMLHeadingElement>(null);
  const { titulo, mensagem, acao } = avisosDeAcesso[estado];

  useEffect(() => {
    const tituloAnterior = document.title;
    document.title = `${titulo} | TechFixOrg`;
    if (estado !== 'validando') cabecalho.current?.focus();
    return () => { document.title = tituloAnterior; };
  }, [estado, titulo]);

  return (
    <main className="portal-access" aria-labelledby="access-title">
      <div className="portal-access-card">
        <h1 id="access-title" ref={cabecalho} tabIndex={-1}>{titulo}</h1>
        <p role={estado === 'validando' ? 'status' : undefined}>{mensagem}</p>
        {acao && (
          <Link className="home-clear ui-primary" to={destino} replace>{acao}</Link>
        )}
      </div>
    </main>
  );
}

function PortalProtegido({ perfil }: { perfil: PerfilOperacional | 'compartilhado' | null }) {
  const { user, token, validandoSessao } = useAuth();
  if (!user || !token) return <AvisoDeAcesso estado={validandoSessao ? 'validando' : 'login'} />;
  if (perfil !== 'compartilhado' && user.role !== perfil) {
    return <AvisoDeAcesso estado="negado" destino={inicioDoPerfil(user.role)} />;
  }

  return <PortalLayout user={user} />;
}

function useAjustarNavegacao() {
  const { hash, key } = useLocation();
  const tipoNavegacao = useNavigationType();

  useEffect(() => {
    if (hash) {
      const destino = document.getElementById(hash.slice(1));
      destino?.focus({ preventScroll: true });
      destino?.scrollIntoView();
    } else if (tipoNavegacao !== 'POP') {
      window.scrollTo(0, 0);
    }
  }, [hash, key, tipoNavegacao]);
}

function LayoutPublico() {
  useAjustarNavegacao();
  return <Outlet />;
}

function PortalLayout({ user }: { user: User }) {
  const { pathname } = useLocation();
  const area = areas.get(pathname.replace(/\/+$/, '').toLowerCase());
  useAjustarNavegacao();

  return (
    <div className="portal-layout">
      {area && <a className="skip-link" href={'#' + area.contentId}>Ir para o conteúdo</a>}
      <Sidebar />
      <div className="portal-main">
        <header className="portal-topbar">
          <div className="portal-topbar-inner">
            <p>{area?.label ?? 'Portal da equipe'}</p>
            <Link className="portal-user" to="/perfil" aria-label={'Meu perfil, ' + user.nome}>
              <UserAvatar nome={user.nome} />
              <span>{user.nome}</span>
            </Link>
          </div>
        </header>
        <Outlet />
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<LayoutPublico />}>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Cadastro />} />
        </Route>
        <Route element={<PortalProtegido perfil="TECNICO" />}>
          <Route path="/tecnico/home" element={<TecnicoProvider><Home /></TecnicoProvider>} />
        </Route>
        <Route element={<PortalProtegido perfil="ADMIN" />}>
          <Route path="/admin" element={<AdminProvider><Admin /></AdminProvider>} />
          <Route path="/admin/pedidos" element={<GerenteProvider perfil="ADMIN"><Gerente /></GerenteProvider>} />
        </Route>
        <Route element={<PortalProtegido perfil="GERENTE" />}>
          <Route path="/gerente/home" element={<GerenteProvider perfil="GERENTE"><Gerente /></GerenteProvider>} />
        </Route>
        <Route element={<PortalProtegido perfil="compartilhado" />}>
          <Route path="/perfil" element={<PerfilProvider><Perfil /></PerfilProvider>} />
          <Route path="/about" element={
            <main className="home-content" id="about-content" tabIndex={-1} aria-labelledby="about-title">
              <PageIntro id="about-title" title="Sobre a TechFixOrg">
                <p>Portal interno para acompanhar pedidos de assistência técnica e organizar os reparos da equipe.</p>
              </PageIntro>
              <section className="home-orders about-overview" aria-labelledby="about-overview-title">
                <div className="home-section-heading"><h2 id="about-overview-title">Áreas do portal</h2></div>
                <dl>
                  <div>
                    <dt><Icon name="orders" />Bancada técnica</dt>
                    <dd>Consulte os pedidos atribuídos a você e acompanhe o status de cada atendimento.</dd>
                  </div>
                  <div>
                    <dt><Icon name="team" />Gestão de pedidos</dt>
                    <dd>Distribua pedidos entre os técnicos e acompanhe os reparos da equipe.</dd>
                  </div>
                  <div>
                    <dt><Icon name="profile" />Administração</dt>
                    <dd>Verifique os cadastros da equipe e atribua perfis de acesso.</dd>
                  </div>
                </dl>
              </section>
            </main>
          } />
        </Route>
        <Route path="*" element={<PortalProtegido perfil={null} />} />
      </Routes>
    </BrowserRouter>
  );
}
export default App;
