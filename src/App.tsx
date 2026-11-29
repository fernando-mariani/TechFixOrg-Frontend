import './App.css';
import { useEffect } from 'react';
import {
  BrowserRouter,
  Link,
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

const areas = new Map([
  ['/admin', { label: 'Administração', contentId: 'admin-content' }],
  ['/admin/pedidos', { label: 'Administração', contentId: 'home-content' }],
  ['/tecnico/home', { label: 'Área do técnico', contentId: 'home-content' }],
  ['/gerente/home', { label: 'Área do gerente', contentId: 'home-content' }],
  ['/perfil', { label: 'Minha conta', contentId: 'perfil-content' }],
  ['/about', { label: 'Sobre', contentId: 'about-content' }],
]);

function PortalLayout() {
  const { pathname, hash, key } = useLocation();
  const tipoNavegacao = useNavigationType();
  const { user } = useAuth();
  const area = areas.get(pathname.replace(/\/+$/, '').toLowerCase());
  const isPublic = /^\/(?:login|cadastro)?\/?$/i.test(pathname);

  useEffect(() => {
    if (hash) {
      const destino = document.getElementById(hash.slice(1));
      destino?.focus({ preventScroll: true });
      destino?.scrollIntoView();
    } else if (tipoNavegacao !== 'POP') {
      window.scrollTo(0, 0);
    }
  }, [hash, key, tipoNavegacao]);

  return (
    <div className={isPublic ? 'portal-layout portal-layout--public' : 'portal-layout'}>
      {area && <a className="skip-link" href={'#' + area.contentId}>Ir para o conteúdo</a>}
      {!isPublic && <Sidebar />}
      <div className="portal-main">
        {!isPublic && (
          <header className="portal-topbar">
            <div className="portal-topbar-inner">
              <p>{area?.label ?? 'Portal da equipe'}</p>
              {user ? (
                <Link className="portal-user" to="/perfil" aria-label={'Meu perfil, ' + user.nome}>
                  <UserAvatar nome={user.nome} />
                  <span>{user.nome}</span>
                </Link>
              ) : <Link className="portal-signin" to="/login">Entrar</Link>}
            </div>
          </header>
        )}
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Cadastro />} />
          <Route path="/tecnico/home" element={<TecnicoProvider><Home /></TecnicoProvider>} />
          <Route path="/admin" element={<AdminProvider><Admin /></AdminProvider>} />
          <Route path="/admin/pedidos" element={<GerenteProvider perfil="ADMIN"><Gerente /></GerenteProvider>} />
          <Route path="/gerente/home" element={<GerenteProvider perfil="GERENTE"><Gerente /></GerenteProvider>} />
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
        </Routes>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <PortalLayout />
    </BrowserRouter>
  );
}
export default App;
