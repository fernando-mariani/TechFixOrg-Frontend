import { useState } from 'react';
import { useAuth } from '../../context/useAuth';
import { usePerfil } from '../../context/usePerfil';
import '../Tecnico/Home/Home.css';
import './Perfil.css';

const nomesDosPerfis = new Map([
  ['ADMIN', 'Administrador'],
  ['GERENTE', 'Gerente'],
  ['TECNICO', 'Técnico'],
  ['USER', 'Usuário'],
]);

export default function Perfil() {
  const { logout } = useAuth();
  const perfil = usePerfil();
  const [estadoLogout, setEstadoLogout] = useState<'pronto' | 'saindo' | 'erro'>('pronto');
  const saindo = estadoLogout === 'saindo';

  async function sairDaConta() {
    setEstadoLogout('saindo');
    try {
      await logout();
      setEstadoLogout('pronto');
    } catch {
      setEstadoLogout('erro');
    }
  }

  return (
    <main className="perfil-page" aria-labelledby="perfil-titulo">
      <div className="home-content">
        <header className="perfil-cabecalho">
          <h1 id="perfil-titulo">Meu perfil</h1>
          <button className="home-clear perfil-sair" type="button" onClick={sairDaConta} disabled={saindo}>
            {saindo ? 'Saindo…' : 'Sair da conta'}
          </button>
        </header>
        {estadoLogout === 'erro' && (
          <p className="perfil-status inline-feedback" role="alert">Não foi possível sair da conta. Tente novamente.</p>
        )}
        <div className="home-orders perfil-card">
          {perfil.status === 'carregando' && <p className="perfil-status" role="status">Carregando seu perfil…</p>}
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
        </div>
      </div>
    </main>
  );
}
