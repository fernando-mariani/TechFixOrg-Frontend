import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../../context/useAuth';
import { usePerfil } from '../../context/usePerfil';
import LoadingRows from '../../components/LoadingRows';
import { Icon, PageIntro, UserAvatar } from '../../components/PortalUI';
import './Perfil.css';

const nomesDosPerfis = new Map([
  ['ADMIN', 'Administrador'],
  ['GERENTE', 'Gerente'],
  ['TECNICO', 'Técnico'],
  ['USER', 'Usuário'],
]);

export default function Perfil() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const perfil = usePerfil();
  const [estadoLogout, setEstadoLogout] = useState<'pronto' | 'saindo' | 'erro'>('pronto');
  const saindo = estadoLogout === 'saindo';

  async function sairDaConta() {
    setEstadoLogout('saindo');
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch {
      setEstadoLogout('erro');
    }
  }

  return (
    <main className="home-content perfil-page" id="perfil-content" tabIndex={-1} aria-labelledby="perfil-titulo">
      <PageIntro id="perfil-titulo" title="Meu perfil" action={
        <button className="home-clear perfil-sair" type="button" onClick={sairDaConta} disabled={saindo}>
          <Icon name="logout" />
          {saindo ? 'Saindo…' : 'Sair da conta'}
        </button>
      } />
      {estadoLogout === 'erro' && (
        <p className="perfil-status inline-feedback" role="alert">Não foi possível sair da conta. Tente novamente.</p>
      )}
      <section className="home-orders perfil-card" aria-labelledby="perfil-dados-titulo">
        <div className="home-section-heading">
          <div className="perfil-section-title">
            {perfil.status === 'pronto' && <UserAvatar nome={perfil.usuario.nome} />}
            <h2 id="perfil-dados-titulo">Dados da conta</h2>
          </div>
        </div>
        {perfil.status === 'carregando' && <LoadingRows label="Carregando seu perfil…" />}
        {perfil.status === 'erro' && (
          <>
            <p className="perfil-status inline-feedback" role="alert">Não foi possível carregar seu perfil.</p>
            <button className="home-clear" type="button" onClick={perfil.recarregarPerfil}>Tentar novamente</button>
          </>
        )}
        {perfil.status === 'pronto' && (
          <dl className="perfil-dados">
            <div>
              <dt>Nome</dt>
              <dd>{perfil.usuario.nome}</dd>
            </div>
            <div>
              <dt>E-mail</dt>
              <dd>{perfil.usuario.email}</dd>
            </div>
            <div>
              <dt>Perfil de acesso</dt>
              <dd><span className="perfil-role">{nomesDosPerfis.get(perfil.usuario.role) ?? perfil.usuario.role}</span></dd>
            </div>
          </dl>
        )}
      </section>
    </main>
  );
}
