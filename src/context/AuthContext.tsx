import { useEffect, useState } from 'react';
import type { PropsWithChildren } from 'react';
import { apiUrl } from '../apiUrl';
import type { AuthSession, CadastroData, LoginData } from '../types/AuthTypes';
import { AuthContext } from './useAuth';
import { consultarUsuarioAtual, lerUsuarioAtual } from './usuarioAtual';

const storageKey = 'techfixorg.token';
const storages = ['sessionStorage', 'localStorage'] as const;

type EstadoSessao = { sessao: AuthSession | null; validando: boolean };
const sessaoAnonima: EstadoSessao = { sessao: null, validando: false };

function lerSessao(token: string): AuthSession {
  const partes = token.split('.');
  if (partes.length !== 3 || partes.some((parte) => !parte)) {
    throw new Error('A API retornou uma sessão inválida ou expirada.');
  }

  const payload = partes[1].replace(/-/g, '+').replace(/_/g, '/');
  const bytes = Uint8Array.from(atob(payload), (caractere) => caractere.charCodeAt(0));
  const claims = JSON.parse(new TextDecoder().decode(bytes));
  const { nome, email, role, exp } = claims ?? {};

  if (typeof nome !== 'string' || typeof email !== 'string' || typeof role !== 'string'
      || typeof exp !== 'number' || !Number.isFinite(exp) || exp * 1000 <= Date.now()) {
    throw new Error('A API retornou uma sessão inválida ou expirada.');
  }

  return { token, expiraEm: exp * 1000, user: { nome, email, role } };
}

function recuperarSessao() {
  for (const chave of storages) {
    try {
      const token = window[chave].getItem(storageKey);
      if (token) return lerSessao(token);
    } catch {
      continue;
    }
  }

  return null;
}

function removerTokenArmazenado(token: string) {
  for (const chave of storages) {
    try {
      if (window[chave].getItem(storageKey) === token) window[chave].removeItem(storageKey);
    } catch {
      continue;
    }
  }
}

async function enviar(path: string, dados: LoginData | CadastroData) {
  let resposta: Response;
  try {
    resposta = await fetch(`${apiUrl}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(dados),
    });
  } catch {
    throw new Error('Não foi possível conectar à API. Tente novamente.');
  }

  if (!resposta.ok) {
    const erro = await resposta.json().catch(() => null);
    const mensagem = typeof erro?.mensagem === 'string' ? erro.mensagem : '';
    throw new Error(mensagem || 'Não foi possível concluir a solicitação. Tente novamente.');
  }

  return resposta;
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [{ sessao, validando }, setEstadoSessao] = useState<EstadoSessao>(() => {
    const recuperada = recuperarSessao();
    return recuperada ? { sessao: recuperada, validando: true } : sessaoAnonima;
  });
  const sessaoPendente = validando ? sessao : null;

  useEffect(() => {
    if (!sessaoPendente) return;
    const controller = new AbortController();

    async function validar(pendente: AuthSession) {
      try {
        const resposta = await consultarUsuarioAtual(pendente.token, controller.signal);
        if (controller.signal.aborted) return;
        if (resposta.status === 401 || resposta.status === 403) removerTokenArmazenado(pendente.token);
        if (!resposta.ok) throw new Error('Não foi possível verificar a sessão.');

        const user = await lerUsuarioAtual(resposta);
        if (controller.signal.aborted) return;
        setEstadoSessao((atual) => atual.sessao === pendente
          ? { sessao: { ...pendente, user }, validando: false }
          : atual);
      } catch {
        if (!controller.signal.aborted) {
          setEstadoSessao((atual) => atual.sessao === pendente ? sessaoAnonima : atual);
        }
      }
    }

    void validar(sessaoPendente);
    return () => controller.abort();
  }, [sessaoPendente]);

  useEffect(() => {
    if (!sessao) return;
    const { token, expiraEm } = sessao;
    let timer: number;

    function verificarExpiracao() {
      const restante = expiraEm - Date.now();
      if (restante > 0) {
        timer = window.setTimeout(verificarExpiracao, Math.min(restante, 2_147_483_647));
        return;
      }
      removerTokenArmazenado(token);
      setEstadoSessao((atual) => atual.sessao?.token === token ? sessaoAnonima : atual);
    }

    verificarExpiracao();
    return () => window.clearTimeout(timer);
  }, [sessao]);

  async function login(dados: LoginData, lembrar = false) {
    const resposta = await enviar('/auth/login', dados);
    const resultado = await resposta.json().catch(() => null);
    if (typeof resultado?.token !== 'string') throw new Error('A API não retornou um token de acesso.');

    let novaSessao: AuthSession;
    try {
      novaSessao = lerSessao(resultado.token);
    } catch {
      throw new Error('A API retornou uma sessão inválida ou expirada.');
    }

    localStorage.removeItem(storageKey);
    sessionStorage.removeItem(storageKey);
    const storage = lembrar ? localStorage : sessionStorage;
    storage.setItem(storageKey, novaSessao.token);
    setEstadoSessao({ sessao: novaSessao, validando: false });
    return novaSessao.user;
  }

  async function cadastrar(dados: CadastroData) {
    const resposta = await enviar('/usuarios', dados);
    if (resposta.status !== 201) throw new Error('A API não confirmou a criação da conta.');
  }

  async function logout() {
    const token = sessao?.token;
    if (!token) return;

    const resposta = await fetch(`${apiUrl}/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!resposta.ok && resposta.status !== 401) {
      throw new Error('Não foi possível encerrar a sessão.');
    }

    removerTokenArmazenado(token);
    setEstadoSessao((atual) => atual.sessao?.token === token ? sessaoAnonima : atual);
  }

  const sessaoVerificada = validando ? null : sessao;

  return (
    <AuthContext.Provider value={{
      user: sessaoVerificada?.user ?? null,
      token: sessaoVerificada?.token ?? null,
      validandoSessao: validando,
      login,
      cadastrar,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}
