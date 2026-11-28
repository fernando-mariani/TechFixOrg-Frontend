import { useEffect, useState } from 'react';
import type { PropsWithChildren } from 'react';
import { Navigate } from 'react-router';
import { apiUrl } from '../apiUrl';
import type { User } from '../types/AuthTypes';
import type { EstadoPerfil } from '../types/PerfilTypes';
import { useAuth } from './useAuth';
import { PerfilContext } from './usePerfil';

async function buscarPerfil(token: string, signal: AbortSignal): Promise<User> {
  const resposta = await fetch(`${apiUrl}/usuarios/me`, {
    method: 'GET',
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
    signal,
  });
  if (!resposta.ok) throw new Error('Não foi possível consultar o perfil.');

  const dados: Partial<User> | null = await resposta.json();
  const { nome, email, role } = dados ?? {};
  if (typeof nome !== 'string' || typeof email !== 'string' || typeof role !== 'string') {
    throw new Error('A API retornou dados de perfil inválidos.');
  }

  return { nome, email, role };
}

function PerfilDaSessao({ token, children }: PropsWithChildren<{ token: string }>) {
  const [resultado, setResultado] = useState<User | null | 'erro'>(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    buscarPerfil(token, controller.signal).then(
      (usuario) => {
        if (!controller.signal.aborted) setResultado(usuario);
      },
      () => {
        if (!controller.signal.aborted) setResultado('erro');
      },
    );

    return () => controller.abort();
  }, [token, tentativa]);

  function recarregarPerfil() {
    setResultado(null);
    setTentativa((atual) => atual + 1);
  }

  let perfil: EstadoPerfil = { status: 'carregando' };
  if (resultado === 'erro') perfil = { status: 'erro', recarregarPerfil };
  else if (resultado) perfil = { status: 'pronto', usuario: resultado };

  return <PerfilContext.Provider value={perfil}>{children}</PerfilContext.Provider>;
}

export function PerfilProvider({ children }: PropsWithChildren) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;

  return <PerfilDaSessao key={token} token={token}>{children}</PerfilDaSessao>;
}
